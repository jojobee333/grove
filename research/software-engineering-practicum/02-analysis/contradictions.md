# Tensions

A timed interview rewards a clear solution in limited time (S001, S012). A durable service requires testing across multiple versions and failures (S002, S010). Use separate timed and untimed tasks.

S004 and S008 address different boundaries. A safely retried request can still produce repeated delivery attempts downstream. Give each layer a stable identity and test both independently.
