from app.services.parsers import parse_int


def test_parse_int_accepts_integer_like_decimal_strings():
    assert parse_int("1758.0") == 1758
    assert parse_int("43.000") == 43


def test_parse_int_rejects_fractional_values():
    assert parse_int("1.5") is None
    assert parse_int("abc") is None
