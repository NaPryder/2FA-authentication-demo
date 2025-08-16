

def serialize_to_dict(rows: tuple, cursor_description: list[str]):
    records = []
    for row in rows:
        record = {}
        for i, column in enumerate(cursor_description):
            record[column.name] = row[i]
        records.append(record)

    return records
