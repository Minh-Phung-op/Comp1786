package com.example.myapplication;

import android.app.AlertDialog;
import android.app.DatePickerDialog;
import android.content.Intent;
import android.os.Bundle;
import android.widget.ArrayAdapter;
import android.widget.Spinner;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.button.MaterialButton;
import com.google.android.material.textfield.TextInputEditText;
import com.google.android.material.textfield.TextInputLayout;
import com.google.android.material.appbar.MaterialToolbar;

import com.example.myapplication.database.DatabaseHelper;
import com.example.myapplication.dao.HikeDao;
import com.example.myapplication.model.Hike;

import java.util.Calendar;
import java.util.Locale;

public class AddHikeActivity extends AppCompatActivity {
    private TextInputEditText etName, etLocation, etDate, etLength, etDescription, etWeather, etElevation, etGroupSize;
    private Spinner spinnerParking, spinnerDifficulty, spinnerTrailType;
    private TextInputLayout tilDate;
    private HikeDao hikeDao;
    private DatabaseHelper dbHelper;
    private long userId;
    private long hikeId = -1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_hike);

        dbHelper = new DatabaseHelper(this);
        hikeDao = new HikeDao(dbHelper);

        etName = findViewById(R.id.et_name);
        etLocation = findViewById(R.id.et_location);
        etDate = findViewById(R.id.et_date);
        etLength = findViewById(R.id.et_length);
        etDescription = findViewById(R.id.et_description);
        etWeather = findViewById(R.id.et_weather);
        etElevation = findViewById(R.id.et_elevation);
        etGroupSize = findViewById(R.id.et_group_size);
        spinnerParking = findViewById(R.id.spinner_parking);
        spinnerDifficulty = findViewById(R.id.spinner_difficulty);
        spinnerTrailType = findViewById(R.id.spinner_trail_type);
        tilDate = findViewById(R.id.til_date);
        MaterialButton btnSubmit = findViewById(R.id.btn_submit);
        MaterialToolbar toolbar = findViewById(R.id.toolbar);

        setSupportActionBar(toolbar);
        toolbar.setNavigationOnClickListener(v -> finish());

        ArrayAdapter<String> parkingAdapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, new String[]{"Yes", "No"});
        parkingAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerParking.setAdapter(parkingAdapter);

        ArrayAdapter<String> difficultyAdapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, new String[]{"Easy", "Medium", "Hard"});
        difficultyAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerDifficulty.setAdapter(difficultyAdapter);

        ArrayAdapter<String> trailTypeAdapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, new String[]{"Loop", "Out-and-back", "Point-to-point"});
        trailTypeAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerTrailType.setAdapter(trailTypeAdapter);

        etDate.setOnClickListener(v -> showDatePickerDialog());
        tilDate.setEndIconOnClickListener(v -> showDatePickerDialog());

        Intent intent = getIntent();
        userId = intent.getLongExtra("user_id", -1);
        hikeId = intent.getLongExtra("hike_id", -1);

        if (hikeId != -1) {
            Hike hike = hikeDao.getHikeById(hikeId);
            if (hike != null) {
                etName.setText(hike.getName());
                etLocation.setText(hike.getLocation());
                etDate.setText(hike.getDate());
                spinnerParking.setSelection(hike.getParking().equals("Yes") ? 0 : 1);
                etLength.setText(String.valueOf(hike.getLength()));
                spinnerDifficulty.setSelection(getDifficultyIndex(hike.getDifficulty()));
                etDescription.setText(hike.getDescription());
                etWeather.setText(hike.getWeather());
                etElevation.setText(hike.getElevation() > 0 ? String.valueOf(hike.getElevation()) : "");
                spinnerTrailType.setSelection(getTrailTypeIndex(hike.getTrailType()));
                etGroupSize.setText(hike.getGroupSize() > 0 ? String.valueOf(hike.getGroupSize()) : "");
                toolbar.setTitle("Edit Hike");
            }
        }

        btnSubmit.setOnClickListener(v -> validateAndConfirm());
    }

    private void showDatePickerDialog() {
        Calendar calendar = Calendar.getInstance();
        int year = calendar.get(Calendar.YEAR);
        int month = calendar.get(Calendar.MONTH);
        int day = calendar.get(Calendar.DAY_OF_MONTH);

        DatePickerDialog datePickerDialog = new DatePickerDialog(this,
                (view, selectedYear, selectedMonth, selectedDay) -> {
                    String date = String.format(Locale.US, "%04d-%02d-%02d", selectedYear, selectedMonth + 1, selectedDay);
                    etDate.setText(date);
                }, year, month, day);
        datePickerDialog.show();
    }

    private int getDifficultyIndex(String difficulty) {
        switch (difficulty) {
            case "Easy": return 0;
            case "Medium": return 1;
            case "Hard": return 2;
            default: return 0;
        }
    }

    private int getTrailTypeIndex(String trailType) {
        switch (trailType) {
            case "Loop": return 0;
            case "Out-and-back": return 1;
            case "Point-to-point": return 2;
            default: return 0;
        }
    }

    private void validateAndConfirm() {
        String name = etName.getText().toString().trim();
        String location = etLocation.getText().toString().trim();
        String date = etDate.getText().toString().trim();
        String parking = spinnerParking.getSelectedItem().toString();
        String lengthStr = etLength.getText().toString().trim();
        String difficulty = spinnerDifficulty.getSelectedItem().toString();
        String description = etDescription.getText().toString().trim();
        String weather = etWeather.getText().toString().trim();
        String elevationStr = etElevation.getText().toString().trim();
        String trailType = spinnerTrailType.getSelectedItem().toString();
        String groupSizeStr = etGroupSize.getText().toString().trim();

        if (name.isEmpty()) {
            etName.setError("Hike name is required");
            return;
        }
        if (location.isEmpty()) {
            etLocation.setError("Location is required");
            return;
        }
        if (date.isEmpty()) {
            etDate.setError("Date is required");
            return;
        }
        if (!date.matches("\\d{4}-\\d{2}-\\d{2}")) {
            etDate.setError("Date must be in YYYY-MM-DD format");
            return;
        }
        if (lengthStr.isEmpty()) {
            etLength.setError("Length is required");
            return;
        }

        double length;
        try {
            length = Double.parseDouble(lengthStr);
            if (length <= 0) {
                etLength.setError("Length must be greater than 0");
                return;
            }
        } catch (NumberFormatException e) {
            etLength.setError("Length must be a number");
            return;
        }

        int elevation = elevationStr.isEmpty() ? 0 : Integer.parseInt(elevationStr);
        int groupSize = groupSizeStr.isEmpty() ? 0 : Integer.parseInt(groupSizeStr);

        Hike hike = new Hike();
        hike.setId(hikeId);
        hike.setUserId(userId);
        hike.setName(name);
        hike.setLocation(location);
        hike.setDate(date);
        hike.setParking(parking);
        hike.setLength(length);
        hike.setDifficulty(difficulty);
        hike.setDescription(description.isEmpty() ? null : description);
        hike.setWeather(weather.isEmpty() ? null : weather);
        hike.setElevation(elevation);
        hike.setTrailType(trailType);
        hike.setGroupSize(groupSize);

        new AlertDialog.Builder(this)
                .setTitle(hikeId == -1 ? "Confirm New Hike" : "Confirm Edit Hike")
                .setMessage("Name: " + name + "\nLocation: " + location + "\nDate: " + date +
                        "\nParking: " + parking + "\nLength: " + length + " km" +
                        "\nDifficulty: " + difficulty +
                        (description.isEmpty() ? "" : "\nDescription: " + description) +
                        (weather.isEmpty() ? "" : "\nWeather: " + weather) +
                        (elevation == 0 ? "" : "\nElevation: " + elevation + " m") +
                        "\nTrail Type: " + trailType +
                        (groupSize == 0 ? "" : "\nGroup Size: " + groupSize))
                .setPositiveButton("Confirm", (dialog, which) -> {
                    if (hikeId == -1) {
                        long id = hikeDao.insertHike(hike);
                        if (id > 0) {
                            Toast.makeText(this, "Hike added successfully", Toast.LENGTH_SHORT).show();
                            finish();
                        } else {
                            Toast.makeText(this, "Failed to add hike", Toast.LENGTH_SHORT).show();
                        }
                    } else {
                        int rows = hikeDao.updateHike(hike);
                        if (rows > 0) {
                            Toast.makeText(this, "Hike updated successfully", Toast.LENGTH_SHORT).show();
                            finish();
                        } else {
                            Toast.makeText(this, "Failed to update hike", Toast.LENGTH_SHORT).show();
                        }
                    }
                })
                .setNegativeButton("Edit", null)
                .show();
    }
}