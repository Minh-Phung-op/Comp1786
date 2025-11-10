package com.example.myapplication.database;

import android.content.Context;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

public class DatabaseHelper extends SQLiteOpenHelper {
    private static final String DATABASE_NAME = "hike_app.db";
    private static final int DATABASE_VERSION = 1;

    // Bảng users
    public static final String TABLE_USERS = "users";
    public static final String COLUMN_USER_ID = "id";
    public static final String COLUMN_USERNAME = "username";
    public static final String COLUMN_PASSWORD = "password";

    // Bảng hikes
    public static final String TABLE_HIKES = "hikes";
    public static final String COLUMN_HIKE_ID = "id";
    public static final String COLUMN_HIKE_USER_ID = "user_id"; // FK to users
    public static final String COLUMN_HIKE_NAME = "name";
    public static final String COLUMN_HIKE_LOCATION = "location";
    public static final String COLUMN_HIKE_DATE = "date";
    public static final String COLUMN_HIKE_PARKING = "parking";
    public static final String COLUMN_HIKE_LENGTH = "length";
    public static final String COLUMN_HIKE_DIFFICULTY = "difficulty";
    public static final String COLUMN_HIKE_DESCRIPTION = "description";
    public static final String COLUMN_HIKE_WEATHER = "weather";
    public static final String COLUMN_HIKE_ELEVATION = "elevation";
    public static final String COLUMN_HIKE_TRAIL_TYPE = "trail_type";
    public static final String COLUMN_HIKE_GROUP_SIZE = "group_size";

    // Bảng observations (mới thêm)
    public static final String TABLE_OBSERVATIONS = "observations";
    public static final String COLUMN_OBS_ID = "id";
    public static final String COLUMN_OBS_HIKE_ID = "hike_id"; // FK to hikes
    public static final String COLUMN_OBS_OBSERVATION = "observation";
    public static final String COLUMN_OBS_TIME = "time";
    public static final String COLUMN_OBS_COMMENTS = "comments";

    public DatabaseHelper(Context context) {
        super(context, DATABASE_NAME, null, DATABASE_VERSION);
    }

    @Override
    public void onCreate(SQLiteDatabase db) {
        // Tạo bảng users
        String createUsersTable = "CREATE TABLE " + TABLE_USERS + " (" +
                COLUMN_USER_ID + " INTEGER PRIMARY KEY AUTOINCREMENT, " +
                COLUMN_USERNAME + " TEXT UNIQUE NOT NULL, " +
                COLUMN_PASSWORD + " TEXT NOT NULL);";
        db.execSQL(createUsersTable);

        // Tạo bảng hikes
        String createHikesTable = "CREATE TABLE " + TABLE_HIKES + " (" +
                COLUMN_HIKE_ID + " INTEGER PRIMARY KEY AUTOINCREMENT, " +
                COLUMN_HIKE_USER_ID + " INTEGER NOT NULL, " +
                COLUMN_HIKE_NAME + " TEXT NOT NULL, " +
                COLUMN_HIKE_LOCATION + " TEXT NOT NULL, " +
                COLUMN_HIKE_DATE + " TEXT NOT NULL, " +
                COLUMN_HIKE_PARKING + " TEXT NOT NULL, " +
                COLUMN_HIKE_LENGTH + " REAL NOT NULL, " +
                COLUMN_HIKE_DIFFICULTY + " TEXT NOT NULL, " +
                COLUMN_HIKE_DESCRIPTION + " TEXT, " +
                COLUMN_HIKE_WEATHER + " TEXT, " +
                COLUMN_HIKE_ELEVATION + " INTEGER, " +
                COLUMN_HIKE_TRAIL_TYPE + " TEXT, " +
                COLUMN_HIKE_GROUP_SIZE + " INTEGER, " +
                "FOREIGN KEY (" + COLUMN_HIKE_USER_ID + ") REFERENCES " + TABLE_USERS + "(" + COLUMN_USER_ID + "));";
        db.execSQL(createHikesTable);

        // Tạo bảng observations
        String createObservationsTable = "CREATE TABLE " + TABLE_OBSERVATIONS + " (" +
                COLUMN_OBS_ID + " INTEGER PRIMARY KEY AUTOINCREMENT, " +
                COLUMN_OBS_HIKE_ID + " INTEGER NOT NULL, " +
                COLUMN_OBS_OBSERVATION + " TEXT NOT NULL, " +
                COLUMN_OBS_TIME + " TEXT NOT NULL, " +
                COLUMN_OBS_COMMENTS + " TEXT, " +
                "FOREIGN KEY (" + COLUMN_OBS_HIKE_ID + ") REFERENCES " + TABLE_HIKES + "(" + COLUMN_HIKE_ID + "));";
        db.execSQL(createObservationsTable);
    }

    @Override
    public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
        db.execSQL("DROP TABLE IF EXISTS " + TABLE_OBSERVATIONS);
        db.execSQL("DROP TABLE IF EXISTS " + TABLE_HIKES);
        db.execSQL("DROP TABLE IF EXISTS " + TABLE_USERS);
        onCreate(db);
    }

    // Thêm phương thức reset DB (cho phần b)
    public void resetDatabase() {
        SQLiteDatabase db = this.getWritableDatabase();
        onUpgrade(db, DATABASE_VERSION, DATABASE_VERSION); // Gọi onUpgrade để drop và create lại
    }
}