import uuid
import psycopg2
from hash_password import hash_password
from query_result_serializer import serialize_to_dict

INSERT_USER_SQL_STATEMENT = """
    INSERT INTO "User" (
        id,
        email,
        hashed_password
    )
    VALUES (%s, %s, %s);
"""

FIND_USER_SQL_STATEMENT = """
    SELECT * FROM "User" WHERE email = %s;
"""

DELETE_USER_SQL_STATEMENT = """
    DELETE FROM "User" WHERE email = %s;
"""

UPDATE_USER_LAST_LOGIN_SQL_STATEMENT = """
    UPDATE "User"
    SET last_logged_in_at = %s
    WHERE id = %s;
"""


def find_user(
    email: str,
    cursor: psycopg2.extensions.cursor,
):
    try:
        cursor.execute(
            FIND_USER_SQL_STATEMENT,
            (email,)
        )
        result = cursor.fetchone()
        if result is None:
            return None
        user: list[dict] = serialize_to_dict([result], cursor.description)
        return user

    except psycopg2.Error as e:
        print(f"Error finding user: {e}")
        return None


def delete_existed_user(
    user_id: uuid.UUID,
    cursor: psycopg2.extensions.cursor,
):
    try:
        cursor.execute(
            DELETE_USER_SQL_STATEMENT,
            (str(user_id),)
        )
    except psycopg2.Error as e:
        print(f"Error deleting user: {e}")
        raise e


def insert_user(
    email: str,
    password: str,
    cursor: psycopg2.extensions.cursor
):
    try:
        user_id = str(uuid.uuid4())
        cursor.execute(
            INSERT_USER_SQL_STATEMENT,
            (
                user_id,
                email,
                hash_password(password)
            ),
        )
        return user_id
    except psycopg2.Error as e:
        print(f"Error inserting user: {e}")
        raise e


def update_user_last_login(
    user_id: str,
    cursor: psycopg2.extensions.cursor,
    last_logged_in_at: str = 'NOW()',
):
    try:
        cursor.execute(
            UPDATE_USER_LAST_LOGIN_SQL_STATEMENT,
            (
                last_logged_in_at,
                user_id,
            )
        )
    except psycopg2.Error as e:
        print(f"Error updating user last login: {e}")
        raise e
