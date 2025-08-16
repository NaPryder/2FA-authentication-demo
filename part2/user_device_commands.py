import psycopg2
from query_result_serializer import serialize_to_dict


FIND_USER_DEVICE_SQL_STATEMENT = """
    SELECT *
    FROM "User_Device" 
    WHERE user_id = %s
        AND device_info = %s
        AND ip = %s ;
"""

INSERT_USER_DEVICE_SQL_STATEMENT = """
    INSERT INTO "User_Device" (
        user_id,
        ip,
        device_info
    )
    VALUES (%s, %s, %s);
"""


def find_user_device(
    user_id: str,
    device_info: str,
    ip: str,
    cursor: psycopg2.extensions.cursor
):
    try:
        cursor.execute(
            FIND_USER_DEVICE_SQL_STATEMENT,
            (
                user_id,
                device_info,
                ip,
            )
        )
        result = cursor.fetchmany()
        if not result:
            return None

        user_device = serialize_to_dict(result, cursor.description)

        return user_device
    except psycopg2.Error as e:
        print(f"Error finding user device: {e}")
        return None


def insert_user_device(
    user_id: str,
    ip: str,
    device_info: str,
    cursor: psycopg2.extensions.cursor
):
    try:
        cursor.execute(
            INSERT_USER_DEVICE_SQL_STATEMENT,
            (
                user_id,
                ip,
                device_info
            )
        )
    except psycopg2.Error as e:
        print(f"Error inserting user device: {e}")
        raise e
