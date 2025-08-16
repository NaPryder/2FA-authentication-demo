# Part 2: Schema Design & Mini Backend Task
Design a data schema to support the authentication system from Part 1.

Additional Mini Task:

The system must store the user's latest login information for: 
1. Displaying "Last Login" in the profile.
2. Detecting abnormal logins (new IP or new Device).


Your tasks:
1. Design a table/collection (SQL or NoSQL) to store latest login data (User ID, Device Info, IP, Time, Location [optional]).
2. Write SQL query or MongoDB aggregation to get:
    - (a) All users who logged in within the past 7 days.
    - (b) Users whose latest login IP is new (never used before).
3. Write sample code (Node.js or Python) to insert a new login record and check conditions.

---

## _Created by Nachai Paramesthanakorn_

## ER Diagram
find in `./ER-diagram.png`


## Setup
### 1. Run Database
You can run Postgres database using `docker-compose.yml`

```bash
# /part2

docker-compose up -d
```

Check:
- Try connect postgres at port __5332__
    - Database name =  pgdb
    - user =  pguser
    - password: samplepwd 



### 2. Setup Python Virtual Environment

Using python version 3.13+

#### 2.1 Initial python virtual environment name `venv`
inital virtual environment in `/part2`
``` bash
# /part2
python -m venv venv
```

Check:
- `/part2/venv` folder should be existed

#### 2.2 Active an virtual environment

``` bash
# Mac
source venv/bin/activate

# Window
./venv/Scripts/activate.bat
```

#### 2.3 Install require libraries
```
pip install -r requirements.txt
```


#### 2.4 Check packages/libs 
```
pip list
```
You will see `psycopg2-binary 2.9.10` in terminal


#### 2.5 Create initial table
Run `create_table.py` script:
```
python create_table.py
```

Check:
-   Check `pgdb` database 
-   Created tables:
    - User table should be existed
    - User_Device table should be existed
    - Login_Log table should be existed


#### 2.6 Insert sample user
You need to create sample user into database.

Run `initial_sample_user.py` script:
```bash
python initial_sample_user.py
```
**Remark :**

This script will create initial 5 users, 
For prevent duplication, If you run script after user was existed in database, it will re-create user.  


### 2.7 Insert mocked up login log
I have prepared mocked up login logs in `insert_login_record.py` file.

Run `insert_login_record.py` script:
```bash
python insert_login_record.py
```
Description:

in `insert_login_record.py` file, I have 5 users in database 

1. I will random through users and random their logs (ip, device_info, location), each user may have 3 - 10 records.
    ```python
    # user for group 1 and 2
    user_choices = [
            "user@sample.com",
            "user2@sample.com",
            "user3@sample.com",
            "user4@sample.com",
            "user5@sample.com"
    ]

    # user IPs for group 1 and 2
    ip_choices = [
        "0.0.0.0",
        "192.168.1.1",
        "10.0.0.1",
        "172.16.0.1",
        "255.255.255.255"
    ]
    ```

2. I split 3 log groups depending on duration.
    - group 1: log created in past 8 - 30 days
    - group 2: log created in past 3 - 7 days
    - group 3: log created in past 1 - 2 days

3. In group 3, I use only 3 users which use new IPs. for testing user using new ip 
    ```python
    # user for group 3
    user_used_new_ips = [
        "user@sample.com",
        "user2@sample.com",
        "user3@sample.com",
    ]
    
    # user IPs for group 3
    ip_choices_new = [
        "0.0.0.1",
        "10.10.10.10"
    ]
    ```

---

## SQL Statements
The answer for 2(a) and 2(b)

### 2(a). All users who logged in within the past 7 days.

The query statement shown in file: `sql_2-a.sql`.
```sql
SELECT u.id, u.email, u.last_logged_in_at
FROM "Login_Log" AS log
    JOIN "User" AS u ON log.user_id = u.id
WHERE
    log.created_at >= NOW() - INTERVAL '7 days'
GROUP BY
    u.id
```

Summarize:
     
I have query through `Login_Log` with joined `User` table

Then filter on current datetime ( NOW() function ) - 7 days

grouping on user_id to get only user detail

---


### 2(b) Users whose latest login IP is new (never used before).

The query statement shown in file: `sql_2-b.sql`.
```sql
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
```

Summarize:

I split into 2 queries,
- in `with clause`, query for finding user last logged-in logs. 
    
    **Using DISTINCT ON** for looking up first record (in this case user_id) in query, 
    
    Then order by created_at and user_id on descending for get lastest logs, which DISTINCT can get the last record.
    
    I have join `User_Device` table to get IP field

- After got user last logged-in logs query,
    
    I have query through `last_login_query` with joined `User` table,
    then filter on log created datetime = user last logged-in datatime


**Remark:**

- **DISTINCT ON** work only in Postgrest
- This query will find only user which _log crated datetime_ = _user last logged-in datatime_
    

---