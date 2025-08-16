from db_connection import connect_to_db
from user_commands import delete_existed_user, find_user, insert_user
from user_device_commands import insert_user_device


def main(
    email: str,
    password: str,
    ip: str,
    device_info: str
):
    connection = connect_to_db()
    try:

        with connection.cursor() as cursor:

            existed_user = find_user(email, cursor)
            if existed_user is not None:
                print("Deleting user to prevent insert error")
                delete_existed_user(email, cursor)

            user_id = insert_user(email, password, cursor)
            insert_user_device(user_id, ip, device_info, cursor)

            connection.commit()

    except:
        connection.rollback()

    finally:
        connection.close()


if __name__ == "__main__":
    print("----Insert Initial User----")

    main(
        email="user@sample.com",
        password="s@mplePWD1",
        ip="0.0.0.0",
        device_info="Macbook Air M4"
    )

    main(
        email="user2@sample.com",
        password="s@mplePWD1",
        ip="100.0.0.0",
        device_info="Macbook Air"
    )

    main(
        email="user3@sample.com",
        password="s@mplePWD1",
        ip="101.0.0.0",
        device_info="Linux"
    )

    main(
        email="user4@sample.com",
        password="s@mplePWD1",
        ip="102.0.0.0",
        device_info="Linux"
    )

    main(
        email="user5@sample.com",
        password="s@mplePWD1",
        ip="103.0.0.0",
        device_info="Windows"
    )

    print("---Finished---")
