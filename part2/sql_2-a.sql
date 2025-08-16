-- 2(a). All users who logged in within the past 7 days.
-- Find detail in README.md

SELECT u.id, u.email, u.last_logged_in_at
FROM "Login_Log" AS log
    JOIN "User" AS u ON log.user_id = u.id
WHERE
    log.created_at >= NOW() - INTERVAL '7 days'
GROUP BY
    u.id