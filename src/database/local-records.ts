import { getLocalDatabase } from '@/database/local-database';

export type LocalUserDetails = {
  id: number | null;
  firebase_uid: string;
  created_at: string;
  updated_at: string | null;
  username: string | null;
  name_first: string | null;
  name_last: string | null;
  gender: string | null;
  birthday: string | null;
  is_active: number;
  is_delete: number;
};

export type LocalSchool = {
  id: string;
  created_at: string;
  updated_at: string | null;
  firebase_uid: string;
  school_id: string;
  school_name: string | null;
  school_address: string | null;
  total_enrolled: number | null;
  total_teachers: number | null;
  classroom_count: number | null;
};

export type LocalAccomplishment = {
  id: string;
  created_at: string;
  updated_at: string | null;
  school_id: string;
  firebase_uid: string;
  activity_date: string | null;
  activity_time: string | null;
  activity_type: string | null;
  notes: string | null;
  deleted_at: string | null;
  is_deleted: number | null;
};

export async function saveLocalUserDetails(user: LocalUserDetails): Promise<void> {
  const database = await getLocalDatabase();
  await database.runAsync(
    `INSERT INTO user_details
      (id, firebase_uid, created_at, updated_at, username, name_first, name_last,
       gender, birthday, is_active, is_delete)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(firebase_uid) DO UPDATE SET
       id = COALESCE(excluded.id, user_details.id),
       updated_at = excluded.updated_at,
       username = excluded.username,
       name_first = excluded.name_first,
       name_last = excluded.name_last,
       gender = excluded.gender,
       birthday = excluded.birthday,
       is_active = excluded.is_active,
       is_delete = excluded.is_delete`,
    user.id,
    user.firebase_uid,
    user.created_at,
    user.updated_at,
    user.username,
    user.name_first,
    user.name_last,
    user.gender,
    user.birthday,
    user.is_active,
    user.is_delete,
  );
}

export async function getLocalUserDetails(
  firebaseUid: string,
): Promise<LocalUserDetails | null> {
  const database = await getLocalDatabase();
  return database.getFirstAsync<LocalUserDetails>(
    `SELECT id, firebase_uid, created_at, updated_at, username, name_first,
            name_last, gender, birthday, is_active, is_delete
     FROM user_details WHERE firebase_uid = ?`,
    firebaseUid,
  );
}

export async function saveLocalSchool(school: LocalSchool): Promise<void> {
  const database = await getLocalDatabase();
  const result = await database.runAsync(
    `INSERT INTO school
      (id, created_at, updated_at, firebase_uid, school_id, school_name,
       school_address, total_enrolled, total_teachers, classroom_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       updated_at = excluded.updated_at,
       firebase_uid = excluded.firebase_uid,
       school_id = excluded.school_id,
       school_name = excluded.school_name,
       school_address = excluded.school_address,
       total_enrolled = excluded.total_enrolled,
       total_teachers = excluded.total_teachers,
       classroom_count = excluded.classroom_count
     WHERE school.firebase_uid = excluded.firebase_uid`,
    school.id,
    school.created_at,
    school.updated_at,
    school.firebase_uid,
    school.school_id,
    school.school_name,
    school.school_address,
    school.total_enrolled,
    school.total_teachers,
    school.classroom_count,
  );

  if (result.changes === 0) {
    throw new Error('Cannot change the owner of a local school.');
  }
}

export async function getLocalSchool(firebaseUid: string): Promise<LocalSchool | null> {
  const database = await getLocalDatabase();
  return database.getFirstAsync<LocalSchool>(
    `SELECT id, created_at, updated_at, firebase_uid, school_id, school_name,
            school_address, total_enrolled, total_teachers, classroom_count
     FROM school WHERE firebase_uid = ?`,
    firebaseUid,
  );
}

export async function saveLocalAccomplishment(
  accomplishment: LocalAccomplishment,
): Promise<void> {
  const database = await getLocalDatabase();
  const result = await database.runAsync(
    `INSERT INTO accomplishment
      (id, created_at, updated_at, school_id, firebase_uid, activity_date,
       activity_time, activity_type, notes, deleted_at, is_deleted)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       updated_at = excluded.updated_at,
       school_id = excluded.school_id,
       firebase_uid = excluded.firebase_uid,
       activity_date = excluded.activity_date,
       activity_time = excluded.activity_time,
       activity_type = excluded.activity_type,
       notes = excluded.notes,
       deleted_at = excluded.deleted_at,
       is_deleted = excluded.is_deleted
     WHERE accomplishment.firebase_uid = excluded.firebase_uid`,
    accomplishment.id,
    accomplishment.created_at,
    accomplishment.updated_at,
    accomplishment.school_id,
    accomplishment.firebase_uid,
    accomplishment.activity_date,
    accomplishment.activity_time,
    accomplishment.activity_type,
    accomplishment.notes,
    accomplishment.deleted_at,
    accomplishment.is_deleted,
  );

  if (result.changes === 0) {
    throw new Error('Cannot change the owner of a local accomplishment.');
  }
}

export async function getLocalMonthlyAccomplishments(
  schoolId: string,
  firebaseUid: string,
  monthStart: string,
  nextMonthStart: string,
): Promise<LocalAccomplishment[]> {
  const database = await getLocalDatabase();
  return database.getAllAsync<LocalAccomplishment>(
    `SELECT id, created_at, updated_at, school_id, firebase_uid, activity_date,
            activity_time, activity_type, notes, deleted_at, is_deleted
     FROM accomplishment
     WHERE school_id = ? AND firebase_uid = ?
       AND activity_date >= ? AND activity_date < ?
       AND deleted_at IS NULL AND COALESCE(is_deleted, 0) = 0
     ORDER BY activity_date, activity_time`,
    schoolId,
    firebaseUid,
    monthStart,
    nextMonthStart,
  );
}
