import psycopg2

POSTGRES_DB = "pgdb"
POSTGRES_USER = "pguser"
POSTGRES_PASSWORD = "samplepwd"
PORT = 5332
HOST = "localhost"


def connect_to_db():
    connection = psycopg2.connect(
        host=HOST,
        dbname=POSTGRES_DB,
        user=POSTGRES_USER,
        password=POSTGRES_PASSWORD,
        port=PORT,
    )
    return connection
