-- Migration: 0002_full_student_schema.sql
-- Database: Cloudflare D1 (SQLite — all TEXT columns are natively UTF-8 / full Unicode, equivalent to utf8mb4)
-- Primary Key: gr_number (વિદ્યાર્થીનો જી.આર. નંબર)

DROP TABLE IF EXISTS students;

CREATE TABLE students (
  -- Primary Key & Required Identifier
  gr_number                 TEXT PRIMARY KEY NOT NULL CHECK(length(trim(gr_number)) > 0),

  -- Section 1: Academic Year (શૈક્ષણિક વર્ષ)
  academic_year             TEXT NOT NULL CHECK(length(trim(academic_year)) > 0),

  -- Section 2: Basic Details (મૂળભૂત માહિતી)
  first_name_guj            TEXT,
  first_name_eng            TEXT,
  father_name_guj           TEXT,
  father_name_eng           TEXT,
  surname_guj               TEXT,
  surname_eng               TEXT,
  full_name_guj             TEXT,
  full_name_eng             TEXT,
  mother_name_guj           TEXT,
  mother_name_eng           TEXT,
  religion_caste_guj        TEXT,
  religion_caste_eng        TEXT,
  birth_place_guj           TEXT,
  birth_place_eng           TEXT,

  -- Section 3: Date of Birth (જન્મ તારીખ)
  dob_day_guj               TEXT,
  dob_day_eng               TEXT,
  dob_month_guj             TEXT,
  dob_month_eng             TEXT,
  dob_year_guj              TEXT,
  dob_year_eng              TEXT,
  dob_numeric_guj           TEXT,
  dob_numeric_eng           TEXT,
  dob_words_guj             TEXT,
  dob_words_eng             TEXT,

  -- Section 4: School Details (શાળાની માહિતી)
  last_school_guj           TEXT,
  last_school_eng           TEXT,
  admission_date_guj        TEXT,
  admission_date_eng        TEXT,
  admission_standard        TEXT,
  admission_varg            TEXT,
  admission_std_other       TEXT,
  admission_varg_other      TEXT,
  admission_std_guj         TEXT,
  admission_std_eng         TEXT,
  medium_guj                TEXT,
  medium_eng                TEXT,
  progress_guj              TEXT,
  progress_eng              TEXT,
  conduct_guj               TEXT,
  conduct_eng               TEXT,

  -- Section 5: Leaving Details (શાળા છોડવા અંગે)
  leaving_date_guj          TEXT,
  leaving_date_eng          TEXT,
  leaving_standard          TEXT,
  leaving_varg              TEXT,
  leaving_std_other         TEXT,
  leaving_varg_other        TEXT,
  leaving_std_guj           TEXT,
  leaving_std_eng           TEXT,
  leaving_reason_guj_select TEXT,
  leaving_reason_guj_other  TEXT,
  leaving_reason_guj        TEXT,
  leaving_reason_eng_select TEXT,
  leaving_reason_eng_other  TEXT,
  leaving_reason_eng        TEXT,
  fee_status                TEXT,

  -- Section 6: IDs & Numbers (ઓળખ અને પ્રમાણપત્ર)
  lc_number                 TEXT,
  lc_book_number            TEXT,
  aadhaar_number            TEXT,
  udise_number              TEXT,
  pen_number                TEXT,
  apaar_id                  TEXT,

  -- Audit Timestamps
  created_at                TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at                TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_students_academic_year ON students(academic_year);
CREATE INDEX idx_students_full_name_guj ON students(full_name_guj);
CREATE INDEX idx_students_full_name_eng ON students(full_name_eng);
CREATE INDEX idx_students_aadhaar_number ON students(aadhaar_number);
CREATE INDEX idx_students_created_at ON students(created_at DESC);
