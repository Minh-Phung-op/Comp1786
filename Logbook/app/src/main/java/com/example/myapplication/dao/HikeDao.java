package com.example.myapplication.dao;

import android.content.ContentValues;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;

import com.example.myapplication.database.DatabaseHelper;
import com.example.myapplication.model.Hike;

import java.util.ArrayList;
import java.util.List;

public class HikeDao {
    private DatabaseHelper dbHelper;

    public HikeDao(DatabaseHelper dbHelper) {
        this.dbHelper = dbHelper;
    }

    public long insertHike(Hike hike) {
        SQLiteDatabase db = dbHelper.getWritableDatabase();
        ContentValues values = new ContentValues();
        values.put(DatabaseHelper.COLUMN_HIKE_USER_ID, hike.getUserId());
        values.put(DatabaseHelper.COLUMN_HIKE_NAME, hike.getName());
        values.put(DatabaseHelper.COLUMN_HIKE_LOCATION, hike.getLocation());
        values.put(DatabaseHelper.COLUMN_HIKE_DATE, hike.getDate());
        values.put(DatabaseHelper.COLUMN_HIKE_PARKING, hike.getParking());
        values.put(DatabaseHelper.COLUMN_HIKE_LENGTH, hike.getLength());
        values.put(DatabaseHelper.COLUMN_HIKE_DIFFICULTY, hike.getDifficulty());
        values.put(DatabaseHelper.COLUMN_HIKE_DESCRIPTION, hike.getDescription());
        values.put(DatabaseHelper.COLUMN_HIKE_WEATHER, hike.getWeather());
        values.put(DatabaseHelper.COLUMN_HIKE_ELEVATION, hike.getElevation());
        values.put(DatabaseHelper.COLUMN_HIKE_TRAIL_TYPE, hike.getTrailType());
        values.put(DatabaseHelper.COLUMN_HIKE_GROUP_SIZE, hike.getGroupSize());
        return db.insert(DatabaseHelper.TABLE_HIKES, null, values);
    }

    public List<Hike> getHikesForUser(long userId) {
        List<Hike> hikes = new ArrayList<>();
        SQLiteDatabase db = dbHelper.getReadableDatabase();
        Cursor cursor = db.query(DatabaseHelper.TABLE_HIKES, null,
                DatabaseHelper.COLUMN_HIKE_USER_ID + " = ?", new String[]{String.valueOf(userId)},
                null, null, null);

        if (cursor.moveToFirst()) {
            do {
                Hike hike = new Hike();
                hike.setId(cursor.getLong(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_ID)));
                hike.setUserId(cursor.getLong(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_USER_ID)));
                hike.setName(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_NAME)));
                hike.setLocation(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_LOCATION)));
                hike.setDate(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_DATE)));
                hike.setParking(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_PARKING)));
                hike.setLength(cursor.getDouble(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_LENGTH)));
                hike.setDifficulty(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_DIFFICULTY)));
                hike.setDescription(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_DESCRIPTION)));
                hike.setWeather(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_WEATHER)));
                hike.setElevation(cursor.getInt(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_ELEVATION)));
                hike.setTrailType(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_TRAIL_TYPE)));
                hike.setGroupSize(cursor.getInt(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_GROUP_SIZE)));
                hikes.add(hike);
            } while (cursor.moveToNext());
        }
        cursor.close();
        return hikes;
    }

    public Hike getHikeById(long hikeId) {
        SQLiteDatabase db = dbHelper.getReadableDatabase();
        Cursor cursor = db.query(DatabaseHelper.TABLE_HIKES, null,
                DatabaseHelper.COLUMN_HIKE_ID + " = ?", new String[]{String.valueOf(hikeId)},
                null, null, null);

        if (cursor.moveToFirst()) {
            Hike hike = new Hike();
            hike.setId(cursor.getLong(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_ID)));
            hike.setUserId(cursor.getLong(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_USER_ID)));
            hike.setName(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_NAME)));
            hike.setLocation(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_LOCATION)));
            hike.setDate(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_DATE)));
            hike.setParking(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_PARKING)));
            hike.setLength(cursor.getDouble(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_LENGTH)));
            hike.setDifficulty(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_DIFFICULTY)));
            hike.setDescription(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_DESCRIPTION)));
            hike.setWeather(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_WEATHER)));
            hike.setElevation(cursor.getInt(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_ELEVATION)));
            hike.setTrailType(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_TRAIL_TYPE)));
            hike.setGroupSize(cursor.getInt(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_HIKE_GROUP_SIZE)));
            cursor.close();
            return hike;
        }
        cursor.close();
        return null;
    }

    public int updateHike(Hike hike) {
        SQLiteDatabase db = dbHelper.getWritableDatabase();
        ContentValues values = new ContentValues();
        values.put(DatabaseHelper.COLUMN_HIKE_USER_ID, hike.getUserId());
        values.put(DatabaseHelper.COLUMN_HIKE_NAME, hike.getName());
        values.put(DatabaseHelper.COLUMN_HIKE_LOCATION, hike.getLocation());
        values.put(DatabaseHelper.COLUMN_HIKE_DATE, hike.getDate());
        values.put(DatabaseHelper.COLUMN_HIKE_PARKING, hike.getParking());
        values.put(DatabaseHelper.COLUMN_HIKE_LENGTH, hike.getLength());
        values.put(DatabaseHelper.COLUMN_HIKE_DIFFICULTY, hike.getDifficulty());
        values.put(DatabaseHelper.COLUMN_HIKE_DESCRIPTION, hike.getDescription());
        values.put(DatabaseHelper.COLUMN_HIKE_WEATHER, hike.getWeather());
        values.put(DatabaseHelper.COLUMN_HIKE_ELEVATION, hike.getElevation());
        values.put(DatabaseHelper.COLUMN_HIKE_TRAIL_TYPE, hike.getTrailType());
        values.put(DatabaseHelper.COLUMN_HIKE_GROUP_SIZE, hike.getGroupSize());
        return db.update(DatabaseHelper.TABLE_HIKES, values,
                DatabaseHelper.COLUMN_HIKE_ID + " = ?", new String[]{String.valueOf(hike.getId())});
    }

    public void deleteHike(long hikeId) {
        SQLiteDatabase db = dbHelper.getWritableDatabase();
        db.delete(DatabaseHelper.TABLE_HIKES,
                DatabaseHelper.COLUMN_HIKE_ID + " = ?", new String[]{String.valueOf(hikeId)});
    }

    public void deleteHikesForUser(long userId) {
        SQLiteDatabase db = dbHelper.getWritableDatabase();
        db.delete(DatabaseHelper.TABLE_HIKES,
                DatabaseHelper.COLUMN_HIKE_USER_ID + " = ?", new String[]{String.valueOf(userId)});
    }

    // Search hikes (basic: by name starting with query, advanced: by name, location, length, date)
    public List<Hike> searchHikesForUser(long userId, String query) {
        List<Hike> hikes = new ArrayList<>();
        SQLiteDatabase db = dbHelper.getReadableDatabase();

        // Tạo query an toàn
        String selection = DatabaseHelper.COLUMN_HIKE_USER_ID + " = ? AND (" +
                DatabaseHelper.COLUMN_HIKE_NAME + " LIKE ? OR " +
                DatabaseHelper.COLUMN_HIKE_LOCATION + " LIKE ? OR " +
                DatabaseHelper.COLUMN_HIKE_DATE + " LIKE ?)";

        String[] selectionArgs = {
                String.valueOf(userId),
                "%" + query + "%",
                "%" + query + "%",
                "%" + query + "%"
        };

        Cursor cursor = null;
        try {
            cursor = db.query(DatabaseHelper.TABLE_HIKES, null, selection, selectionArgs, null, null, null);

            if (cursor != null && cursor.moveToFirst()) {
                do {
                    Hike hike = new Hike();

                    // DÙNG getColumnIndex() + kiểm tra null để tránh crash
                    int idIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_ID);
                    int userIdIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_USER_ID);
                    int nameIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_NAME);
                    int locationIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_LOCATION);
                    int dateIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_DATE);
                    int parkingIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_PARKING);
                    int lengthIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_LENGTH);
                    int difficultyIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_DIFFICULTY);
                    int descIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_DESCRIPTION);
                    int weatherIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_WEATHER);
                    int elevationIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_ELEVATION);
                    int trailTypeIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_TRAIL_TYPE);
                    int groupSizeIndex = cursor.getColumnIndex(DatabaseHelper.COLUMN_HIKE_GROUP_SIZE);

                    if (idIndex != -1) hike.setId(cursor.getLong(idIndex));
                    if (userIdIndex != -1) hike.setUserId(cursor.getLong(userIdIndex));
                    if (nameIndex != -1) hike.setName(cursor.getString(nameIndex));
                    if (locationIndex != -1) hike.setLocation(cursor.getString(locationIndex));
                    if (dateIndex != -1) hike.setDate(cursor.getString(dateIndex));
                    if (parkingIndex != -1) hike.setParking(cursor.getString(parkingIndex));
                    if (lengthIndex != -1) hike.setLength(cursor.getDouble(lengthIndex));
                    if (difficultyIndex != -1) hike.setDifficulty(cursor.getString(difficultyIndex));
                    if (descIndex != -1) hike.setDescription(cursor.getString(descIndex));
                    if (weatherIndex != -1) hike.setWeather(cursor.getString(weatherIndex));
                    if (elevationIndex != -1) hike.setElevation(cursor.getInt(elevationIndex));
                    if (trailTypeIndex != -1) hike.setTrailType(cursor.getString(trailTypeIndex));
                    if (groupSizeIndex != -1) hike.setGroupSize(cursor.getInt(groupSizeIndex));

                    hikes.add(hike);
                } while (cursor.moveToNext());
            }
        } catch (Exception e) {
            e.printStackTrace();
        } finally {
            if (cursor != null) {
                cursor.close();
            }
        }
        return hikes;
    }
}