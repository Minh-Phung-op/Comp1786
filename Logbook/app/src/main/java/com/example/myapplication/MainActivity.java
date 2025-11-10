package com.example.myapplication;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.Log;
import android.view.View;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AlertDialog;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.example.myapplication.adapter.HikeAdapter;
import com.example.myapplication.dao.HikeDao;
import com.example.myapplication.database.DatabaseHelper;
import com.example.myapplication.model.Hike;
import com.google.android.material.floatingactionbutton.ExtendedFloatingActionButton;
import com.google.android.material.floatingactionbutton.FloatingActionButton;

import java.util.ArrayList;
import java.util.List;

public class MainActivity extends AppCompatActivity {
    private RecyclerView rvHikes;
    private HikeAdapter hikeAdapter;
    private HikeDao hikeDao;
    private DatabaseHelper dbHelper;
    private long userId;

    // UI Elements
    private TextView tvTotalHikes;
    private EditText etSearch;

    private static final String TAG = "MainActivity";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        dbHelper = new DatabaseHelper(this);
        hikeDao = new HikeDao(dbHelper);

        SharedPreferences prefs = getSharedPreferences("app_prefs", MODE_PRIVATE);
        userId = prefs.getLong("user_id", -1);
        if (userId == -1) {
            Toast.makeText(this, "User not logged in", Toast.LENGTH_SHORT).show();
            startActivity(new Intent(this, LoginActivity.class));
            finish();
            return;
        }

        rvHikes = findViewById(R.id.rv_hikes);
        tvTotalHikes = findViewById(R.id.tv_total_hikes);
        etSearch = findViewById(R.id.et_search);

        if (etSearch == null || tvTotalHikes == null || rvHikes == null) {
            Log.e(TAG, "View null: etSearch=" + etSearch + ", tvTotalHikes=" + tvTotalHikes + ", rvHikes=" + rvHikes);
            Toast.makeText(this, "Layout error: View not found", Toast.LENGTH_LONG).show();
            finish();
            return;
        }

        rvHikes.setLayoutManager(new LinearLayoutManager(this));
        loadHikes();

        etSearch.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                searchHikes(s.toString().trim());
            }

            @Override
            public void afterTextChanged(Editable s) {}
        });

        ExtendedFloatingActionButton btnAddHike = findViewById(R.id.btn_add_hike);
        btnAddHike.setOnClickListener(v -> {
            Intent intent = new Intent(MainActivity.this, AddHikeActivity.class);
            intent.putExtra("user_id", userId);
            startActivity(intent);
        });

        FloatingActionButton btnDeleteMyHikes = findViewById(R.id.btn_reset_db);
        btnDeleteMyHikes.setOnClickListener(v -> {
            new AlertDialog.Builder(this)
                    .setTitle("Delete all hikes?")
                    .setMessage("Are you sure you want to delete your entire hike? This action cannot be undone.")
                    .setPositiveButton("Delete", (dialog, which) -> {
                        hikeDao.deleteHikesForUser(userId);
                        Toast.makeText(this, "Complete delete your entire hike", Toast.LENGTH_SHORT).show();
                        loadHikes();
                    })
                    .setNegativeButton("Cancel", null)
                    .show();
        });
    }

    private void loadHikes() {
        try {
            List<Hike> hikes = hikeDao.getHikesForUser(userId);
            if (hikes == null) hikes = new ArrayList<>();
            updateTotalHikes(hikes.size());
            updateHikeList(hikes);
            updateEmptyState(hikes.isEmpty());
        } catch (Exception e) {
            Log.e(TAG, "Error loading hikes: " + e.getMessage(), e);
            Toast.makeText(this, "Error loading data", Toast.LENGTH_SHORT).show();
        }
    }

    private void searchHikes(String query) {
        try {
            List<Hike> hikes;
            if (query.isEmpty()) {
                hikes = hikeDao.getHikesForUser(userId);
            } else {
                hikes = hikeDao.searchHikesForUser(userId, query);
            }
            if (hikes == null) hikes = new ArrayList<>();
            updateTotalHikes(hikes.size());
            updateHikeList(hikes);
            updateEmptyState(hikes.isEmpty());
        } catch (Exception e) {
            Log.e(TAG, "Error searching hikes: " + e.getMessage(), e);
            Toast.makeText(this, "Error searching data", Toast.LENGTH_SHORT).show();
        }
    }

    private void updateHikeList(List<Hike> hikes) {
        hikeAdapter = new HikeAdapter(hikes, new HikeAdapter.OnItemClickListener() {
            @Override
            public void onEditClick(Hike hike) {
                Intent intent = new Intent(MainActivity.this, AddHikeActivity.class);
                intent.putExtra("hike_id", hike.getId());
                intent.putExtra("user_id", userId);
                startActivity(intent);
            }

            @Override
            public void onDeleteClick(Hike hike) {
                hikeDao.deleteHike(hike.getId());
                Toast.makeText(MainActivity.this, "Hike deleted", Toast.LENGTH_SHORT).show();
                loadHikes();
            }

            @Override
            public void onAddObservationClick(Hike hike) {
                Intent intent = new Intent(MainActivity.this, AddObservationActivity.class);
                intent.putExtra("hike_id", hike.getId());
                startActivity(intent);
            }
        });
        rvHikes.setAdapter(hikeAdapter);
    }

    private void updateTotalHikes(int count) {
        tvTotalHikes.setText(count + (count == 1 ? " Hike" : " Hikes"));
    }

    private void updateEmptyState(boolean isEmpty) {
        View emptyState = findViewById(R.id.empty_state);
        if (emptyState != null) {
            emptyState.setVisibility(isEmpty ? View.VISIBLE : View.GONE);
        }
        rvHikes.setVisibility(isEmpty ? View.GONE : View.VISIBLE);
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadHikes();
    }
}