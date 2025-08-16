from db_connection import connect_to_db

# Extension for gen uuid
ENABLE_UUID_EXTENSION = """
    CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
"""

# User table
CREATE_USER_TABLE_SQL_STATEMENT = """
    CREATE TABLE IF NOT EXISTS "User" (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        email VARCHAR(100) NOT NULL UNIQUE,
        hashed_password TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_logged_in_at TIMESTAMPTZ,
        hashed_refresh_token TEXT
    );
"""

# User_Device table
CREATE_USER_DEVICE_TABLE_SQL_STATEMENT = """
    CREATE TABLE IF NOT EXISTS "User_Device" (
        id SERIAL PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
        ip VARCHAR(45),
        device_info VARCHAR(255),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
"""

# Login_Log table
CREATE_LOGIN_LOG_TABLE_SQL_STATEMENT = """
    CREATE TABLE IF NOT EXISTS "Login_Log" (
        id SERIAL PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
        user_device_id INT REFERENCES "User_Device"(id) ON DELETE SET NULL,
        location TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
"""

INDEXING_SQL_STATEMENT = """
    CREATE INDEX idx_login_log_user_id ON "Login_Log" (user_id);
    CREATE INDEX idx_login_log_created_at ON "Login_Log" (created_at);
    CREATE INDEX idx_user_device_user_id ON "User_Device" (user_id);
    CREATE INDEX idx_user_device_created_at ON "User_Device" (created_at);
"""


def create_table():
    connection = connect_to_db()

    try:
        with connection.cursor() as cursor:
            cursor.execute(ENABLE_UUID_EXTENSION)
            cursor.execute(CREATE_USER_TABLE_SQL_STATEMENT)
            cursor.execute(CREATE_USER_DEVICE_TABLE_SQL_STATEMENT)
            cursor.execute(CREATE_LOGIN_LOG_TABLE_SQL_STATEMENT)
            cursor.execute(INDEXING_SQL_STATEMENT)

        connection.commit()

    except Exception as e:
        print(f"Error creating tables: {e}")

    finally:
        connection.close()


if __name__ == "__main__":
    print("----Create Tables----")

    create_table()

    print("---Finished---")
