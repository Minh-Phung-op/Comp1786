package com.example.myapplication.adapter;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.myapplication.R;
import com.example.myapplication.model.Hike;

import java.util.List;

public class HikeAdapter extends RecyclerView.Adapter<HikeAdapter.HikeViewHolder> {
    private List<Hike> hikeList;
    private OnItemClickListener listener;

    public interface OnItemClickListener {
        void onEditClick(Hike hike);
        void onDeleteClick(Hike hike);
        void onAddObservationClick(Hike hike);
    }

    public HikeAdapter(List<Hike> hikeList, OnItemClickListener listener) {
        this.hikeList = hikeList;
        this.listener = listener;
    }

    @NonNull
    @Override
    public HikeViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_hike, parent, false);
        return new HikeViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull HikeViewHolder holder, int position) {
        Hike hike = hikeList.get(position);
        holder.tvName.setText(hike.getName());
        holder.tvLocation.setText(hike.getLocation());
        holder.tvDate.setText(hike.getDate());
        holder.tvLength.setText(String.valueOf(hike.getLength()) + " km");
        holder.tvDifficulty.setText(hike.getDifficulty());

        holder.btnEdit.setOnClickListener(v -> listener.onEditClick(hike));
        holder.btnDelete.setOnClickListener(v -> listener.onDeleteClick(hike));
        holder.btnAddObs.setOnClickListener(v -> listener.onAddObservationClick(hike));
    }

    @Override
    public int getItemCount() {
        return hikeList.size();
    }

    public void updateList(List<Hike> newList) {
        hikeList = newList;
        notifyDataSetChanged();
    }

    static class HikeViewHolder extends RecyclerView.ViewHolder {
        TextView tvName, tvLocation, tvDate, tvLength, tvDifficulty;
        View btnEdit, btnDelete, btnAddObs;

        public HikeViewHolder(@NonNull View itemView) {
            super(itemView);
            tvName = itemView.findViewById(R.id.tv_hike_name);
            tvLocation = itemView.findViewById(R.id.tv_hike_location);
            tvDate = itemView.findViewById(R.id.tv_hike_date);
            tvLength = itemView.findViewById(R.id.tv_hike_length);
            tvDifficulty = itemView.findViewById(R.id.tv_hike_difficulty);
            btnEdit = itemView.findViewById(R.id.btn_edit);
            btnDelete = itemView.findViewById(R.id.btn_delete);
            btnAddObs = itemView.findViewById(R.id.btn_add_observation);
        }
    }
}