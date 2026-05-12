import hashlib
import json
import secrets
import sqlite3
from datetime import datetime
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse


ROOT = Path(__file__).resolve().parent
DATA_DIR = ROOT / "data"
DB_PATH = DATA_DIR / "rehab.db"
DEFAULT_WOMAN_AVATAR = "./woman.png"


def now_iso():
    return datetime.now().isoformat(timespec="seconds")


def dict_factory(cursor, row):
    return {col[0]: row[idx] for idx, col in enumerate(cursor.description)}


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = dict_factory
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def table_columns(conn, table_name):
    rows = conn.execute(f"PRAGMA table_info({table_name})").fetchall()
    return {row["name"] for row in rows}


def ensure_column(conn, table_name, column_name, ddl):
    if column_name not in table_columns(conn, table_name):
        conn.execute(f"ALTER TABLE {table_name} ADD COLUMN {ddl}")


def hash_password(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt.encode("utf-8"), 120000).hex()


def make_user_id():
    return f"U{secrets.randbelow(9000) + 1000}"


def init_db():
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    conn = get_db()
    cur = conn.cursor()
    cur.executescript(
        """
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            salt TEXT NOT NULL,
            bio TEXT NOT NULL DEFAULT '',
            avatar_url TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS sessions (
            token TEXT PRIMARY KEY,
            user_id TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS follows (
            follower_id TEXT NOT NULL,
            followee_id TEXT NOT NULL,
            created_at TEXT NOT NULL,
            PRIMARY KEY (follower_id, followee_id),
            FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (followee_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS posts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            author_id TEXT NOT NULL,
            title TEXT NOT NULL DEFAULT '',
            category TEXT NOT NULL DEFAULT '经验交流',
            content TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS post_likes (
            post_id INTEGER NOT NULL,
            user_id TEXT NOT NULL,
            created_at TEXT NOT NULL,
            PRIMARY KEY (post_id, user_id),
            FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS post_comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            post_id INTEGER NOT NULL,
            user_id TEXT NOT NULL,
            parent_comment_id INTEGER,
            reply_to_user_id TEXT,
            content TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (parent_comment_id) REFERENCES post_comments(id) ON DELETE CASCADE,
            FOREIGN KEY (reply_to_user_id) REFERENCES users(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS favorites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            item TEXT NOT NULL,
            category TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS history (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            item TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS checkins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            date TEXT NOT NULL,
            minutes INTEGER NOT NULL,
            type TEXT NOT NULL,
            fatigue REAL NOT NULL DEFAULT 1,
            created_at TEXT NOT NULL,
            UNIQUE(user_id, date),
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sender_id TEXT NOT NULL,
            receiver_id TEXT NOT NULL,
            content TEXT NOT NULL,
            is_read INTEGER NOT NULL DEFAULT 0,
            created_at TEXT NOT NULL,
            FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
            FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS video_comments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            video_id TEXT NOT NULL,
            content TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        );
        """
    )

    ensure_column(conn, "posts", "title", "title TEXT NOT NULL DEFAULT ''")
    ensure_column(conn, "posts", "category", "category TEXT NOT NULL DEFAULT '经验交流'")
    ensure_column(conn, "post_comments", "parent_comment_id", "parent_comment_id INTEGER")
    ensure_column(conn, "post_comments", "reply_to_user_id", "reply_to_user_id TEXT")
    ensure_column(conn, "messages", "is_read", "is_read INTEGER NOT NULL DEFAULT 0")
    conn.execute(
        "UPDATE users SET avatar_url = ? WHERE avatar_url = '' OR avatar_url LIKE 'https://i.pravatar.cc/%'",
        (DEFAULT_WOMAN_AVATAR,),
    )

    conn.execute("DELETE FROM users WHERE id IN ('U2001', 'U2002')")
    conn.commit()
    conn.close()


def user_public(conn, user_id):
    row = conn.execute(
        """
        SELECT id, username, bio, avatar_url, created_at
        FROM users
        WHERE id = ?
        """,
        (user_id,),
    ).fetchone()
    if not row:
        return None
    row["avatar"] = row.pop("avatar_url") or DEFAULT_WOMAN_AVATAR
    return row


def list_users(conn):
    rows = conn.execute(
        """
        SELECT
            u.id,
            u.username,
            u.bio,
            u.avatar_url,
            COALESCE(f1.following_count, 0) AS following_count,
            COALESCE(f2.followers_count, 0) AS followers_count
        FROM users u
        LEFT JOIN (
            SELECT follower_id, COUNT(*) AS following_count
            FROM follows
            GROUP BY follower_id
        ) f1 ON f1.follower_id = u.id
        LEFT JOIN (
            SELECT followee_id, COUNT(*) AS followers_count
            FROM follows
            GROUP BY followee_id
        ) f2 ON f2.followee_id = u.id
        ORDER BY u.created_at ASC
        """
    ).fetchall()
    for row in rows:
        row["avatar"] = row.pop("avatar_url") or DEFAULT_WOMAN_AVATAR
    return rows


def list_posts(conn):
    posts = conn.execute(
        """
        SELECT
            p.id,
            p.author_id,
            u.username AS author,
            COALESCE(u.avatar_url, '') AS author_avatar,
            p.title,
            p.category,
            p.content,
            p.created_at,
            COUNT(DISTINCT pl.user_id) AS likes
        FROM posts p
        JOIN users u ON u.id = p.author_id
        LEFT JOIN post_likes pl ON pl.post_id = p.id
        GROUP BY p.id
        ORDER BY p.created_at DESC, p.id DESC
        """
    ).fetchall()
    comment_rows = conn.execute(
        """
        SELECT
            pc.id,
            pc.post_id,
            pc.parent_comment_id,
            pc.reply_to_user_id,
            pc.content,
            pc.created_at,
            u.id AS user_id,
            u.username AS author,
            ru.username AS reply_to_name
        FROM post_comments pc
        JOIN users u ON u.id = pc.user_id
        LEFT JOIN users ru ON ru.id = pc.reply_to_user_id
        ORDER BY pc.created_at ASC, pc.id ASC
        """
    ).fetchall()
    comment_map = {}
    for row in comment_rows:
        comment_map.setdefault(row["post_id"], []).append({
            "id": row["id"],
            "authorId": row["user_id"],
            "author": row["author"],
            "content": row["content"],
            "time": row["created_at"],
            "parentCommentId": row["parent_comment_id"],
            "replyToUserId": row["reply_to_user_id"],
            "replyToName": row["reply_to_name"],
        })
    for post in posts:
        comments = comment_map.get(post["id"], [])
        post["commentCount"] = len(comments)
        post["comments"] = comments
        post["authorAvatar"] = post.pop("author_avatar") or DEFAULT_WOMAN_AVATAR
    return posts


def list_favorites(conn, user_id):
    return conn.execute(
        """
        SELECT item, category, created_at AS time
        FROM favorites
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 50
        """,
        (user_id,),
    ).fetchall()


def list_history(conn, user_id):
    rows = conn.execute(
        """
        SELECT created_at, item
        FROM history
        WHERE user_id = ?
        ORDER BY id DESC
        LIMIT 80
        """,
        (user_id,),
    ).fetchall()
    return [f"{row['created_at']} {row['item']}" for row in rows]


def list_checkins(conn, user_id):
    return conn.execute(
        """
        SELECT date, minutes, type, fatigue, created_at
        FROM checkins
        WHERE user_id = ?
        ORDER BY date DESC
        """,
        (user_id,),
    ).fetchall()


def following_ids(conn, user_id):
    rows = conn.execute(
        "SELECT followee_id FROM follows WHERE follower_id = ? ORDER BY created_at DESC",
        (user_id,),
    ).fetchall()
    return [row["followee_id"] for row in rows]


def unread_dm_count(conn, user_id):
    row = conn.execute(
        "SELECT COUNT(*) AS c FROM messages WHERE receiver_id = ? AND is_read = 0",
        (user_id,),
    ).fetchone()
    return row["c"]


def unread_dm_by_partner(conn, user_id):
    rows = conn.execute(
        """
        SELECT sender_id, COUNT(*) AS c
        FROM messages
        WHERE receiver_id = ? AND is_read = 0
        GROUP BY sender_id
        """,
        (user_id,),
    ).fetchall()
    return {row["sender_id"]: row["c"] for row in rows}


def followers_count(conn, user_id):
    row = conn.execute(
        "SELECT COUNT(*) AS c FROM follows WHERE followee_id = ?",
        (user_id,),
    ).fetchone()
    return row["c"]


def list_dm_partners(conn, user_id):
    follow_ids = set(following_ids(conn, user_id))
    message_rows = conn.execute(
        """
        SELECT DISTINCT
            CASE
                WHEN sender_id = ? THEN receiver_id
                ELSE sender_id
            END AS partner_id
        FROM messages
        WHERE sender_id = ? OR receiver_id = ?
        """,
        (user_id, user_id, user_id),
    ).fetchall()
    ids = list(follow_ids | {row["partner_id"] for row in message_rows if row["partner_id"]})
    unread_map = unread_dm_by_partner(conn, user_id)
    partners = []
    for uid in ids:
        profile = user_public(conn, uid)
        if not profile:
            continue
        profile["unreadCount"] = unread_map.get(uid, 0)
        partners.append(profile)
    return partners


def list_messages(conn, user_id, target_id):
    return conn.execute(
        """
        SELECT
            m.id,
            m.sender_id AS from_id,
            m.receiver_id AS to_id,
            su.username AS from_name,
            ru.username AS to_name,
            m.content AS text,
            m.is_read,
            m.created_at AS time
        FROM messages m
        JOIN users su ON su.id = m.sender_id
        JOIN users ru ON ru.id = m.receiver_id
        WHERE
            (m.sender_id = ? AND m.receiver_id = ?)
            OR
            (m.sender_id = ? AND m.receiver_id = ?)
        ORDER BY m.id ASC
        """,
        (user_id, target_id, target_id, user_id),
    ).fetchall()


def mark_thread_read(conn, user_id, target_id):
    conn.execute(
        """
        UPDATE messages
        SET is_read = 1
        WHERE receiver_id = ? AND sender_id = ? AND is_read = 0
        """,
        (user_id, target_id),
    )
    conn.commit()


def get_post_detail(conn, post_id):
    post = next((item for item in list_posts(conn) if str(item["id"]) == str(post_id)), None)
    if not post:
        return None
    author = user_public(conn, post["author_id"])
    post["authorProfile"] = author
    return post


def get_user_profile_payload(conn, user_id, viewer_id=None):
    profile = user_public(conn, user_id)
    if not profile:
        return None
    profile["followingCount"] = len(following_ids(conn, user_id))
    profile["followersCount"] = followers_count(conn, user_id)
    posts = [post for post in list_posts(conn) if post["author_id"] == user_id]
    profile["posts"] = posts[:10]
    profile["postCount"] = len(posts)
    profile["isFollowing"] = bool(
        viewer_id and conn.execute(
            "SELECT 1 AS found FROM follows WHERE follower_id = ? AND followee_id = ?",
            (viewer_id, user_id),
        ).fetchone()
    )
    return profile


def list_video_comments(conn, video_id):
    return conn.execute(
        """
        SELECT
            vc.id,
            u.username AS author,
            vc.content,
            vc.created_at
        FROM video_comments vc
        JOIN users u ON u.id = vc.user_id
        WHERE vc.video_id = ?
        ORDER BY vc.id DESC
        LIMIT 30
        """,
        (video_id,),
    ).fetchall()


def create_session(conn, user_id):
    token = secrets.token_urlsafe(32)
    conn.execute(
        "INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)",
        (token, user_id, now_iso()),
    )
    conn.commit()
    return token


def session_user(conn, token):
    if not token:
        return None
    row = conn.execute(
        """
        SELECT u.id, u.username, u.bio, u.avatar_url
        FROM sessions s
        JOIN users u ON u.id = s.user_id
        WHERE s.token = ?
        """,
        (token,),
    ).fetchone()
    if not row:
        return None
    row["avatar"] = row.pop("avatar_url") or DEFAULT_WOMAN_AVATAR
    return row


class RehabHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PATCH, OPTIONS")
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(HTTPStatus.NO_CONTENT)
        self.end_headers()

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self.handle_api("GET", parsed)
            return
        super().do_GET()

    def do_POST(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self.handle_api("POST", parsed)
            return
        self.send_error(HTTPStatus.NOT_FOUND)

    def do_PATCH(self):
        parsed = urlparse(self.path)
        if parsed.path.startswith("/api/"):
            self.handle_api("PATCH", parsed)
            return
        self.send_error(HTTPStatus.NOT_FOUND)

    def parse_json_body(self):
        length = int(self.headers.get("Content-Length", "0") or "0")
        if length <= 0:
            return {}
        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw) if raw else {}

    def auth_token(self):
        value = self.headers.get("Authorization", "")
        if value.startswith("Bearer "):
            return value[7:].strip()
        return ""

    def send_json(self, payload, status=HTTPStatus.OK):
        encoded = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)

    def error_json(self, message, status=HTTPStatus.BAD_REQUEST):
        self.send_json({"error": message}, status)

    def require_user(self, conn):
        user = session_user(conn, self.auth_token())
        if not user:
            self.error_json("请先登录后再操作。", HTTPStatus.UNAUTHORIZED)
            return None
        return user

    def bootstrap_payload(self, conn, user=None):
        payload = {
            "user": user,
            "users": list_users(conn),
            "posts": list_posts(conn),
            "favorites": [],
            "history": [],
            "checkins": [],
            "followingIds": [],
            "followersCount": 0,
            "dmPartners": [],
            "unreadDmCount": 0,
            "unreadByUser": {},
        }
        if user:
            payload["favorites"] = list_favorites(conn, user["id"])
            payload["history"] = list_history(conn, user["id"])
            payload["checkins"] = list_checkins(conn, user["id"])
            payload["followingIds"] = following_ids(conn, user["id"])
            payload["followersCount"] = followers_count(conn, user["id"])
            payload["dmPartners"] = list_dm_partners(conn, user["id"])
            payload["unreadDmCount"] = unread_dm_count(conn, user["id"])
            payload["unreadByUser"] = unread_dm_by_partner(conn, user["id"])
        return payload

    def handle_api(self, method, parsed):
        conn = get_db()
        try:
            path = parsed.path
            query = parse_qs(parsed.query)

            if method == "GET" and path == "/api/bootstrap":
                user = session_user(conn, self.auth_token())
                self.send_json(self.bootstrap_payload(conn, user))
                return

            if method == "POST" and path == "/api/auth/register":
                body = self.parse_json_body()
                username = (body.get("username") or "").strip()
                password = (body.get("password") or "").strip()
                if not username or not password:
                    self.error_json("请输入用户名和密码。")
                    return
                exists = conn.execute("SELECT id FROM users WHERE username = ?", (username,)).fetchone()
                if exists:
                    self.error_json("用户已存在。", HTTPStatus.CONFLICT)
                    return
                user_id = make_user_id()
                while conn.execute("SELECT id FROM users WHERE id = ?", (user_id,)).fetchone():
                    user_id = make_user_id()
                salt = secrets.token_hex(8)
                conn.execute(
                    """
                    INSERT INTO users (id, username, password_hash, salt, bio, avatar_url, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        user_id,
                        username,
                        hash_password(password, salt),
                        salt,
                        "这个人很神秘，什么都没有留下。",
                        DEFAULT_WOMAN_AVATAR,
                        now_iso(),
                    ),
                )
                token = create_session(conn, user_id)
                user = session_user(conn, token)
                self.send_json({"token": token, "user": user}, HTTPStatus.CREATED)
                return

            if method == "POST" and path == "/api/auth/login":
                body = self.parse_json_body()
                username = (body.get("username") or "").strip()
                password = (body.get("password") or "").strip()
                row = conn.execute(
                    "SELECT id, salt, password_hash FROM users WHERE username = ?",
                    (username,),
                ).fetchone()
                if not row:
                    self.error_json("登录失败，请检查账号或密码。", HTTPStatus.UNAUTHORIZED)
                    return
                if hash_password(password, row["salt"]) != row["password_hash"]:
                    self.error_json("登录失败，请检查账号或密码。", HTTPStatus.UNAUTHORIZED)
                    return
                token = create_session(conn, row["id"])
                user = session_user(conn, token)
                self.send_json({"token": token, "user": user})
                return

            if method == "POST" and path == "/api/auth/logout":
                token = self.auth_token()
                if token:
                    conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
                    conn.commit()
                self.send_json({"ok": True})
                return

            if method == "PATCH" and path == "/api/me":
                user = self.require_user(conn)
                if not user:
                    return
                body = self.parse_json_body()
                bio = body.get("bio")
                avatar = body.get("avatarUrl")
                if bio is not None:
                    conn.execute("UPDATE users SET bio = ? WHERE id = ?", (bio.strip(), user["id"]))
                if avatar is not None:
                    conn.execute("UPDATE users SET avatar_url = ? WHERE id = ?", (avatar.strip(), user["id"]))
                conn.commit()
                self.send_json({"user": user_public(conn, user["id"])})
                return

            if method == "GET" and path == "/api/users/search":
                user = self.require_user(conn)
                if not user:
                    return
                keyword = (query.get("q", [""])[0] or "").strip().lower()
                users = [
                    item for item in list_users(conn)
                    if item["id"] != user["id"]
                    and (
                        not keyword
                        or keyword in item["id"].lower()
                        or keyword in item["username"].lower()
                    )
                ]
                self.send_json({"users": users, "followingIds": following_ids(conn, user["id"])})
                return

            if method == "GET" and path.startswith("/api/users/") and path.endswith("/profile"):
                target_id = path.split("/")[3]
                viewer = session_user(conn, self.auth_token())
                payload = get_user_profile_payload(conn, target_id, viewer["id"] if viewer else None)
                if not payload:
                    self.error_json("用户不存在。", HTTPStatus.NOT_FOUND)
                    return
                self.send_json({"profile": payload})
                return

            if method == "POST" and path == "/api/follows/toggle":
                user = self.require_user(conn)
                if not user:
                    return
                body = self.parse_json_body()
                target_id = (body.get("targetId") or "").strip()
                if not target_id or target_id == user["id"]:
                    self.error_json("关注目标无效。")
                    return
                exists = conn.execute("SELECT id FROM users WHERE id = ?", (target_id,)).fetchone()
                if not exists:
                    self.error_json("目标用户不存在。", HTTPStatus.NOT_FOUND)
                    return
                row = conn.execute(
                    "SELECT 1 AS found FROM follows WHERE follower_id = ? AND followee_id = ?",
                    (user["id"], target_id),
                ).fetchone()
                if row:
                    conn.execute(
                        "DELETE FROM follows WHERE follower_id = ? AND followee_id = ?",
                        (user["id"], target_id),
                    )
                    following = False
                else:
                    conn.execute(
                        "INSERT INTO follows (follower_id, followee_id, created_at) VALUES (?, ?, ?)",
                        (user["id"], target_id, now_iso()),
                    )
                    following = True
                conn.commit()
                self.send_json(
                    {
                        "following": following,
                        "followingIds": following_ids(conn, user["id"]),
                        "followersCount": followers_count(conn, user["id"]),
                    }
                )
                return

            if method == "POST" and path == "/api/posts":
                user = self.require_user(conn)
                if not user:
                    return
                body = self.parse_json_body()
                title = (body.get("title") or "").strip()
                category = (body.get("category") or "经验交流").strip() or "经验交流"
                content = (body.get("content") or "").strip()
                if not content:
                    self.error_json("帖子内容不能为空。")
                    return
                conn.execute(
                    "INSERT INTO posts (author_id, title, category, content, created_at) VALUES (?, ?, ?, ?, ?)",
                    (user["id"], title or content[:20], category, content, now_iso()),
                )
                conn.commit()
                self.send_json({"posts": list_posts(conn)}, HTTPStatus.CREATED)
                return

            if method == "GET" and path.startswith("/api/posts/"):
                post_id = path.split("/")[3]
                if len(path.split("/")) == 4:
                    payload = get_post_detail(conn, post_id)
                    if not payload:
                        self.error_json("帖子不存在。", HTTPStatus.NOT_FOUND)
                        return
                    self.send_json({"post": payload})
                    return

            if method == "POST" and path.startswith("/api/posts/") and path.endswith("/like"):
                user = self.require_user(conn)
                if not user:
                    return
                post_id = path.split("/")[3]
                conn.execute(
                    "INSERT OR IGNORE INTO post_likes (post_id, user_id, created_at) VALUES (?, ?, ?)",
                    (post_id, user["id"], now_iso()),
                )
                conn.commit()
                self.send_json({"posts": list_posts(conn)})
                return

            if method == "POST" and path.startswith("/api/posts/") and path.endswith("/comments"):
                user = self.require_user(conn)
                if not user:
                    return
                post_id = path.split("/")[3]
                body = self.parse_json_body()
                content = (body.get("content") or "").strip()
                parent_comment_id = body.get("parentCommentId")
                reply_to_user_id = body.get("replyToUserId")
                if not content:
                    self.error_json("评论不能为空。")
                    return
                conn.execute(
                    """
                    INSERT INTO post_comments (post_id, user_id, parent_comment_id, reply_to_user_id, content, created_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                    """,
                    (post_id, user["id"], parent_comment_id, reply_to_user_id, content, now_iso()),
                )
                conn.commit()
                self.send_json({"posts": list_posts(conn), "post": get_post_detail(conn, post_id)}, HTTPStatus.CREATED)
                return

            if method == "POST" and path == "/api/favorites":
                user = self.require_user(conn)
                if not user:
                    return
                body = self.parse_json_body()
                item = (body.get("item") or "").strip()
                category = (body.get("category") or "").strip()
                if not item or not category:
                    self.error_json("收藏内容不完整。")
                    return
                conn.execute(
                    "INSERT INTO favorites (user_id, item, category, created_at) VALUES (?, ?, ?, ?)",
                    (user["id"], item, category, now_iso()),
                )
                conn.commit()
                self.send_json({"favorites": list_favorites(conn, user["id"])}, HTTPStatus.CREATED)
                return

            if method == "POST" and path == "/api/history":
                user = self.require_user(conn)
                if not user:
                    return
                body = self.parse_json_body()
                item = (body.get("item") or "").strip()
                if not item:
                    self.error_json("历史记录内容不能为空。")
                    return
                conn.execute(
                    "INSERT INTO history (user_id, item, created_at) VALUES (?, ?, ?)",
                    (user["id"], item, now_iso()),
                )
                conn.commit()
                self.send_json({"history": list_history(conn, user["id"])}, HTTPStatus.CREATED)
                return

            if method == "POST" and path == "/api/checkins":
                user = self.require_user(conn)
                if not user:
                    return
                body = self.parse_json_body()
                date = (body.get("date") or "").strip()
                minutes = int(body.get("minutes") or 0)
                exercise_type = (body.get("type") or "").strip()
                fatigue = float(body.get("fatigue") or 1)
                if not date or not minutes or not exercise_type:
                    self.error_json("打卡数据不完整。")
                    return
                conn.execute(
                    """
                    INSERT INTO checkins (user_id, date, minutes, type, fatigue, created_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                    ON CONFLICT(user_id, date) DO UPDATE SET
                        minutes = excluded.minutes,
                        type = excluded.type,
                        fatigue = excluded.fatigue,
                        created_at = excluded.created_at
                    """,
                    (user["id"], date, minutes, exercise_type, fatigue, now_iso()),
                )
                conn.commit()
                self.send_json({"checkins": list_checkins(conn, user["id"])})
                return

            if method == "GET" and path == "/api/messages":
                user = self.require_user(conn)
                if not user:
                    return
                target_id = (query.get("withUserId", [""])[0] or "").strip()
                mark_read = (query.get("markRead", ["0"])[0] or "0").strip() == "1"
                if not target_id:
                    self.error_json("缺少私信对象。")
                    return
                if mark_read:
                    mark_thread_read(conn, user["id"], target_id)
                self.send_json({
                    "messages": list_messages(conn, user["id"], target_id),
                    "unreadDmCount": unread_dm_count(conn, user["id"]),
                    "unreadByUser": unread_dm_by_partner(conn, user["id"]),
                })
                return

            if method == "POST" and path == "/api/messages":
                user = self.require_user(conn)
                if not user:
                    return
                body = self.parse_json_body()
                target_id = (body.get("targetId") or "").strip()
                text = (body.get("text") or "").strip()
                if not target_id or not text:
                    self.error_json("私信内容不能为空。")
                    return
                exists = conn.execute("SELECT id FROM users WHERE id = ?", (target_id,)).fetchone()
                if not exists:
                    self.error_json("目标用户不存在。", HTTPStatus.NOT_FOUND)
                    return
                conn.execute(
                    "INSERT INTO messages (sender_id, receiver_id, content, is_read, created_at) VALUES (?, ?, ?, 0, ?)",
                    (user["id"], target_id, text, now_iso()),
                )
                conn.commit()
                self.send_json({
                    "messages": list_messages(conn, user["id"], target_id),
                    "unreadDmCount": unread_dm_count(conn, user["id"]),
                    "unreadByUser": unread_dm_by_partner(conn, user["id"]),
                }, HTTPStatus.CREATED)
                return

            if method == "GET" and path == "/api/video-comments":
                video_id = (query.get("videoId", [""])[0] or "").strip()
                if not video_id:
                    self.error_json("缺少视频 ID。")
                    return
                self.send_json({"comments": list_video_comments(conn, video_id)})
                return

            if method == "POST" and path == "/api/video-comments":
                user = self.require_user(conn)
                if not user:
                    return
                body = self.parse_json_body()
                video_id = (body.get("videoId") or "").strip()
                content = (body.get("content") or "").strip()
                if not video_id or not content:
                    self.error_json("评论内容不能为空。")
                    return
                conn.execute(
                    "INSERT INTO video_comments (user_id, video_id, content, created_at) VALUES (?, ?, ?, ?)",
                    (user["id"], video_id, content, now_iso()),
                )
                conn.commit()
                self.send_json({"comments": list_video_comments(conn, video_id)}, HTTPStatus.CREATED)
                return

            self.error_json("接口不存在。", HTTPStatus.NOT_FOUND)
        except ValueError:
            self.error_json("请求数据格式不正确。")
        except json.JSONDecodeError:
            self.error_json("JSON 解析失败。")
        finally:
            conn.close()


def run():
    init_db()
    server = ThreadingHTTPServer(("127.0.0.1", 8000), RehabHandler)
    print("Server running at http://127.0.0.1:8000")
    server.serve_forever()


if __name__ == "__main__":
    run()
