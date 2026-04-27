import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  rating: number;
  onChange: (value: number) => void;
};

export default function RatingStars({ rating, onChange }: Props) {
  return (
    <View style={styles.container}>
      {[1, 2, 3, 4, 5].map((star) => {
        const isActive = star <= rating;

        return (
          <TouchableOpacity
            key={star}
            onPress={() => onChange(star)}
            style={styles.starButton}
            activeOpacity={0.7}
          >
            <Ionicons
              name={isActive ? 'star' : 'star-outline'}
              size={28}
              color={isActive ? '#d89b00' : '#b0bec5'}
            />
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  starButton: {
    padding: 2,
  },
});