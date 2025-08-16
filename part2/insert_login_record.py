import random
import datetime
from db_connection import connect_to_db
from login_log_commands import insert_login_log
from user_commands import find_user, update_user_last_login
from user_device_commands import find_user_device, insert_user_device


def main(
    email: str,
    device_info: str,
    ip: str,
    location: str,
    loggedin_at: datetime.datetime
):

    connection = connect_to_db()

    with connection.cursor() as cursor:

        existed_user = find_user(email, cursor)
        if not existed_user:
            print(f"User with email {email} does not exist.")
            return

        user_id = existed_user[0]['id']  # user id
        user_device = find_user_device(
            user_id=user_id,
            device_info=device_info,
            ip=ip,
            cursor=cursor
        )

        if not user_device:
            # need to create user device
            insert_user_device(
                user_id,
                ip,
                device_info,
                cursor
            )
            connection.commit()
            user_device = find_user_device(
                user_id=user_id,
                device_info=device_info,
                ip=ip,
                cursor=cursor
            )

        # Get user device id
        user_device_id = [
            device['id']
            for device in user_device
            if (
                device['device_info'] == device_info and
                device["ip"] == ip
            )
        ][0]
        insert_login_log(
            user_id=user_id,
            user_device_id=user_device_id,
            location=location,
            cursor=cursor,
            created_at=loggedin_at.astimezone().isoformat()
        )
        update_user_last_login(
            user_id=user_id,
            cursor=cursor,
            last_logged_in_at=loggedin_at.astimezone().isoformat()
        )
        connection.commit()

    connection.close()


def random_past_datetime(min_days=1, max_days=30):
    now = datetime.datetime.now()
    return now - datetime.timedelta(
        days=random.randint(min_days, max_days),
        hours=random.randint(0, 23),
        minutes=random.randint(0, 59)
    )


if __name__ == "__main__":

    now = datetime.datetime.now()

    device_info_choices = [
        "Macbook Air M4",
        "iPhone 14",
        "iPad Pro",
        "Dell XPS 13",
        "Samsung Galaxy S21"
    ]
    ip_choices = [
        "0.0.0.0",
        "192.168.1.1",
        "10.0.0.1",
        "172.16.0.1",
        "255.255.255.255"
    ]
    ip_choices_new = [
        "0.0.0.1",
        "10.10.10.10"
    ]
    location_choices = [
        "Asia/Bangkok",
        "Europe/London",
        "America/New_York",
        "Australia/Sydney",
        "Africa/Cairo"
    ]

    user_choices = [
        "user@sample.com",
        "user2@sample.com",
        "user3@sample.com",
        "user4@sample.com",
        "user5@sample.com"
    ]

    user_used_new_ips = [
        "user@sample.com",
        "user2@sample.com",
        "user3@sample.com",
    ]
    # 1 user may have multiple devices/ip/location
    # 1 user may have 3-10 login records
    # Mockup Login Logs (Past: > 8 days)
    log_group1 = [
        dict(
            email=email,
            device_info=random.choice(device_info_choices),
            ip=random.choice(ip_choices),
            location=random.choice(location_choices),
            loggedin_at=random_past_datetime(8, 30)
        )
        for email in user_choices
        for _ in range(random.randint(3, 10))
    ]

    # Mockup Login Logs (Past: 3-7 days)
    log_group2 = [
        dict(
            email=email,
            device_info=random.choice(device_info_choices),
            ip=random.choice(ip_choices),
            location=random.choice(location_choices),
            loggedin_at=random_past_datetime(3, 7)
        )
        for email in user_choices
        for _ in range(random.randint(3, 10))
    ]

    log_group3 = [
        dict(
            email=email,
            device_info=random.choice(device_info_choices),
            ip=random.choice(ip_choices_new),  # use new IPs
            location=random.choice(location_choices),
            loggedin_at=random_past_datetime(1, 2)
        )
        for email in user_used_new_ips
    ]

    print(f"---- Start Insert Login Logs ----")

    print(f"Login Logs (> 8 days) = {len(log_group1)} ")
    print(f"Login Logs (3-7 days) = {len(log_group2)} ")
    print(f"Login Logs (1-2 days) = {len(log_group3)} ")
    for log in log_group1 + log_group2 + log_group3:
        main(**log)

    print(f"---- End ----")

    # main(
    #     email="user@sample.com",
    #     device_info="Macbook Air M4",
    #     ip="110.0.0.0",
    #     location="Asia/Bangkok",
    #     loggedin_at=past
    # )
