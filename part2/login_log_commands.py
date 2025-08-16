
import psycopg2

INSERT_LOGIN_LOG_SQL_STATEMENT = """
    INSERT INTO "Login_Log" (
        user_id,
        user_device_id,
        location,
        created_at
    )
    VALUES (%s, %s, %s, %s);
"""


def insert_login_log(
    user_id: str,
    user_device_id: str,
    location: str,
    cursor: psycopg2.extensions.cursor,
    created_at: str = 'NOW()',
):
    try:
        cursor.execute(
            INSERT_LOGIN_LOG_SQL_STATEMENT,
            (
                user_id,
                user_device_id,
                location,
                created_at,
            )
        )
    except psycopg2.Error as e:
        print(f"Error inserting login log: {e}")
        raise e
