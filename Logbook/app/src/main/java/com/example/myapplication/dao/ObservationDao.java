package com.example.myapplication.dao;

import android.content.ContentValues;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;

import com.example.myapplication.database.DatabaseHelper;
import com.example.myapplication.model.Observation;

import java.util.ArrayList;
import java.util.List;

public class ObservationDao {
    private DatabaseHelper dbHelper;

    public ObservationDao(DatabaseHelper dbHelper) {
        this.dbHelper = dbHelper;
    }

    public long insertObservation(Observation observation) {
        SQLiteDatabase db = dbHelper.getWritableDatabase();
        ContentValues values = new ContentValues();
        values.put(DatabaseHelper.COLUMN_OBS_HIKE_ID, observation.getHikeId());
        values.put(DatabaseHelper.COLUMN_OBS_OBSERVATION, observation.getObservation());
        values.put(DatabaseHelper.COLUMN_OBS_TIME, observation.getTime());
        values.put(DatabaseHelper.COLUMN_OBS_COMMENTS, observation.getComments());
        return db.insert(DatabaseHelper.TABLE_OBSERVATIONS, null, values);
    }

    public List<Observation> getObservationsForHike(long hikeId) {
        List<Observation> observations = new ArrayList<>();
        SQLiteDatabase db = dbHelper.getReadableDatabase();
        Cursor cursor = db.query(DatabaseHelper.TABLE_OBSERVATIONS, null,
                DatabaseHelper.COLUMN_OBS_HIKE_ID + " = ?", new String[]{String.valueOf(hikeId)},
                null, null, null);

        if (cursor.moveToFirst()) {
            do {
                Observation obs = new Observation();
                obs.setId(cursor.getLong(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_OBS_ID)));
                obs.setHikeId(cursor.getLong(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_OBS_HIKE_ID)));
                obs.setObservation(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_OBS_OBSERVATION)));
                obs.setTime(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_OBS_TIME)));
                obs.setComments(cursor.getString(cursor.getColumnIndexOrThrow(DatabaseHelper.COLUMN_OBS_COMMENTS)));
                observations.add(obs);
            } while (cursor.moveToNext());
        }
        cursor.close();
        return observations;
    }

    public int updateObservation(Observation observation) {
        SQLiteDatabase db = dbHelper.getWritableDatabase();
        ContentValues values = new ContentValues();
        values.put(DatabaseHelper.COLUMN_OBS_OBSERVATION, observation.getObservation());
        values.put(DatabaseHelper.COLUMN_OBS_TIME, observation.getTime());
        values.put(DatabaseHelper.COLUMN_OBS_COMMENTS, observation.getComments());
        return db.update(DatabaseHelper.TABLE_OBSERVATIONS, values,
                DatabaseHelper.COLUMN_OBS_ID + " = ?", new String[]{String.valueOf(observation.getId())});
    }

    public void deleteObservation(long obsId) {
        SQLiteDatabase db = dbHelper.getWritableDatabase();
        db.delete(DatabaseHelper.TABLE_OBSERVATIONS,
                DatabaseHelper.COLUMN_OBS_ID + " = ?", new String[]{String.valueOf(obsId)});
    }
}