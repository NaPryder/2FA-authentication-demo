-- 2(b) Users whose latest login IP is new (never used before).
-- Find detail in README.md

WITH
    last_login_query AS (
        SELECT DISTINCT
            ON (log.user_id) ud.ip,
            log.user_id,
            log.created_at
        FROM
            "Login_Log" AS log
            JOIN "User_Device" AS ud ON log.user_device_id = ud.id
        ORDER BY log.user_id, log.created_at DESC
    )
SELECT u.id, u.email, last_login.ip, last_login.created_at, u.last_logged_in_at
FROM
    last_login_query AS last_login
    JOIN "User" AS u ON u.id = last_login.user_id
WHERE
    last_login.created_at = u.last_logged_in_at;