package com.example.myapplication.adapter;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.example.myapplication.R;
import com.example.myapplication.model.Observation;

import java.util.List;

public class ObservationAdapter extends RecyclerView.Adapter<ObservationAdapter.ObservationViewHolder> {
    private List<Observation> observationList;
    private OnItemClickListener listener;

    public interface OnItemClickListener {
        void onEditClick(Observation observation);
        void onDeleteClick(Observation observation);
    }

    public ObservationAdapter(List<Observation> observationList, OnItemClickListener listener) {
        this.observationList = observationList;
        this.listener = listener;
    }

    @NonNull
    @Override
    public ObservationViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_observation, parent, false);
        return new ObservationViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ObservationViewHolder holder, int position) {
        Observation obs = observationList.get(position);
        holder.tvObservation.setText(obs.getObservation());
        holder.tvTime.setText(obs.getTime());
        holder.tvComments.setText(obs.getComments() != null ? obs.getComments() : "");

        holder.btnEdit.setOnClickListener(v -> listener.onEditClick(obs));
        holder.btnDelete.setOnClickListener(v -> listener.onDeleteClick(obs));
    }

    @Override
    public int getItemCount() {
        return observationList.size();
    }

    public void updateList(List<Observation> newList) {
        observationList = newList;
        notifyDataSetChanged();
    }

    static class ObservationViewHolder extends RecyclerView.ViewHolder {
        TextView tvObservation, tvTime, tvComments;
        View btnEdit, btnDelete;

        public ObservationViewHolder(@NonNull View itemView) {
            super(itemView);
            tvObservation = itemView.findViewById(R.id.tv_observation);
            tvTime = itemView.findViewById(R.id.tv_time);
            tvComments = itemView.findViewById(R.id.tv_comments);
            btnEdit = itemView.findViewById(R.id.btn_edit_obs);
            btnDelete = itemView.findViewById(R.id.btn_delete_obs);
        }
    }
}