package com.example.myapplication;

import android.app.AlertDialog;
import android.content.Intent;
import android.os.Bundle;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;
import android.widget.ImageButton;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.myapplication.adapter.ObservationAdapter;
import com.example.myapplication.database.DatabaseHelper;
import com.example.myapplication.dao.ObservationDao;
import com.example.myapplication.model.Observation;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Locale;

public class AddObservationActivity extends AppCompatActivity {
    private EditText etObservation, etTime, etComments;
    private RecyclerView rvObservations;
    private ObservationAdapter observationAdapter;
    private ObservationDao observationDao;
    private DatabaseHelper dbHelper;
    private long hikeId;
    private long observationId = -1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_observation);

        dbHelper = new DatabaseHelper(this);
        observationDao = new ObservationDao(dbHelper);

        Intent intent = getIntent();
        hikeId = intent.getLongExtra("hike_id", -1);
        if (hikeId == -1) {
            Toast.makeText(this, "Invalid hike", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }

        etObservation = findViewById(R.id.et_observation);
        etTime = findViewById(R.id.et_time);
        etComments = findViewById(R.id.et_comments);
        Button btnSubmit = findViewById(R.id.btn_submit);
        rvObservations = findViewById(R.id.rv_observations);

        SimpleDateFormat sdf = new SimpleDateFormat("HH:mm", Locale.getDefault());
        etTime.setText(sdf.format(new Date()));

        rvObservations.setLayoutManager(new LinearLayoutManager(this));
        loadObservations();

        btnSubmit.setOnClickListener(v -> validateAndConfirm());

        ImageButton btnClose = findViewById(R.id.btn_close);
        btnClose.setOnClickListener(v -> {
            finish();
        });
    }

    private void validateAndConfirm() {
        String observation = etObservation.getText().toString().trim();
        String time = etTime.getText().toString().trim();
        String comments = etComments.getText().toString().trim();

        if (observation.isEmpty() || time.isEmpty()) {
            Toast.makeText(this, "Please enter all required information", Toast.LENGTH_SHORT).show();
            return;
        }

        if (!time.matches("\\d{2}:\\d{2}")) {
            Toast.makeText(this, "format requires HH:MM", Toast.LENGTH_SHORT).show();
            return;
        }

        Observation obs = new Observation();
        obs.setId(observationId);
        obs.setHikeId(hikeId);
        obs.setObservation(observation);
        obs.setTime(time);
        obs.setComments(comments.isEmpty() ? null : comments);

        new AlertDialog.Builder(this)
                .setTitle("Confirm Observation")
                .setMessage("Observation: " + observation + "\nTime: " + time +
                        (comments.isEmpty() ? "" : "\nComments: " + comments))
                .setPositiveButton("Confirm", (dialog, which) -> {
                    if (observationId == -1) {
                        long id = observationDao.insertObservation(obs);
                        if (id > 0) {
                            Toast.makeText(this, "Observation added successfully", Toast.LENGTH_SHORT).show();
                            resetForm();
                            loadObservations();
                        } else {
                            Toast.makeText(this, "Failed to add observation", Toast.LENGTH_SHORT).show();
                        }
                    } else {
                        int rows = observationDao.updateObservation(obs);
                        if (rows > 0) {
                            Toast.makeText(this, "Observation updated successfully", Toast.LENGTH_SHORT).show();
                            resetForm();
                            loadObservations();
                        } else {
                            Toast.makeText(this, "Failed to update observation", Toast.LENGTH_SHORT).show();
                        }
                    }
                })
                .setNegativeButton("Edit", null)
                .show();
    }

    private void loadObservations() {
        List<Observation> observations = observationDao.getObservationsForHike(hikeId);
        observationAdapter = new ObservationAdapter(observations, new ObservationAdapter.OnItemClickListener() {
            @Override
            public void onEditClick(Observation observation) {
                observationId = observation.getId();
                etObservation.setText(observation.getObservation());
                etTime.setText(observation.getTime());
                etComments.setText(observation.getComments() != null ? observation.getComments() : "");
            }

            @Override
            public void onDeleteClick(Observation observation) {
                observationDao.deleteObservation(observation.getId());
                Toast.makeText(AddObservationActivity.this, "Observation deleted", Toast.LENGTH_SHORT).show();
                loadObservations();
            }
        });
        rvObservations.setAdapter(observationAdapter);
    }

    private void resetForm() {
        etObservation.setText("");
        SimpleDateFormat sdf = new SimpleDateFormat("HH:mm", Locale.getDefault());
        etTime.setText(sdf.format(new Date()));
        etComments.setText("");
        observationId = -1;
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadObservations();
    }
}