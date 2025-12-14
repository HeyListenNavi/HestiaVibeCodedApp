import React, { useState, useMemo } from 'react';
import { View, Text, Image, ScrollView, Modal, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, DateData } from 'react-native-calendars';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import client from '@/api/client';
import { Amenity, Reservation } from '@/types/amenities';

// Generate time slots from 8 AM to 8 PM
const TIME_SLOTS = Array.from({ length: 13 }, (_, i) => {
    const hour = i + 8;
    const date = new Date();
    date.setHours(hour, 0, 0);
    return {
        label: date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true }),
        value: `${hour.toString().padStart(2, '0')}:00`
    };
});

export default function AmenitiesScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const [selectedDate, setSelectedDate] = useState(() => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    });
    const [bookingModalVisible, setBookingModalVisible] = useState(false);
    const [selectedAmenity, setSelectedAmenity] = useState<Amenity | null>(null);
    const [selectedTime, setSelectedTime] = useState<string | null>(null);

    const { data: amenities, isLoading: loadingAmenities } = useQuery({
        queryKey: ['amenities'],
        queryFn: async () => {
            const response = await client.get<{ data: Amenity[] }>('/amenities');
            const data = response.data.data || response.data;
            return Array.isArray(data) ? data : [];
        },
    });

    const { data: reservations, isLoading: loadingReservations } = useQuery({
        queryKey: ['reservations'],
        queryFn: async () => {
            const response = await client.get<{ data: Reservation[] }>('/reservations');
            const data = response.data.data || response.data;
            return Array.isArray(data) ? data : [];
        }
    });

    const bookMutation = useMutation({
        mutationFn: async () => {
            if (!selectedAmenity || !selectedTime) throw new Error("Missing data");

            // selectedDate is "YYYY-MM-DD" (Local)
            // selectedTime is "HH:mm" (Local)

            // Create a Date object representing this local time
            // We append ":00" for seconds
            const localDateTimeString = `${selectedDate}T${selectedTime}:00`;
            const localDate = new Date(localDateTimeString);

            // Convert to UTC string format for API: YYYY-MM-DD HH:mm:ss
            // toISOString() returns "2025-12-14T16:00:00.000Z"
            // We strip the T and Z to get "2025-12-14 16:00:00"
            const utcString = localDate.toISOString().slice(0, 19).replace('T', ' ');

            const payload = {
                amenity_id: selectedAmenity.id,
                date: utcString,
                duration_hours: 1,
            };

            await client.post('/reservations', payload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['reservations'] });
            Alert.alert('Success', 'Reservation created successfully!');
            setBookingModalVisible(false);
            setSelectedTime(null);
        },
        onError: (err: any) => {
            Alert.alert('Error', err.response?.data?.message || 'Failed to book reservation');
        }
    });

    // Mark dates with reservations
    const markedDates = useMemo(() => {
        const marks: any = {};
        const d = new Date();
        const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

        // Mark existing reservations
        reservations?.forEach(res => {
            // Convert UTC reservation date to Local YYYY-MM-DD for correct calendar placement
            const resDate = new Date(res.date);
            const localYMD = `${resDate.getFullYear()}-${String(resDate.getMonth() + 1).padStart(2, '0')}-${String(resDate.getDate()).padStart(2, '0')}`;

            if (localYMD) {
                marks[localYMD] = {
                    marked: true,
                    dotColor: '#0D486C'
                };
            }
        });

        // Handle selected date (merge with existing mark)
        if (selectedDate) {
            marks[selectedDate] = {
                ...(marks[selectedDate] || {}),
                selected: true,
                selectedColor: '#0D486C',
                disableTouchEvent: true
            };
        }

        return marks;
    }, [reservations, selectedDate]);

    // Filter reservations for the selected date
    const dailyReservations = useMemo(() => {
        return reservations?.filter(res => {
            // Convert reservation UTC string to Local YYYY-MM-DD
            const resDate = new Date(res.date);
            const localYMD = `${resDate.getFullYear()}-${String(resDate.getMonth() + 1).padStart(2, '0')}-${String(resDate.getDate()).padStart(2, '0')}`;
            return localYMD === selectedDate;
        }) || [];
    }, [reservations, selectedDate]);

    // Check availability for a time slot (simple client-side check against MY reservations + filtering logic if we had ALL reservations)
    // NOTE: In a real app we'd fetch "availability" for this day. For now, we just check if *we* overlapped or if the API rejects it.
    // Ideally we would check if *any* reservation exists for this amenity at this time.
    // Since we only fetch "My Reservations" usually, we might miss others.
    // However, for the UI demo, we can at least show slots.

    const handleBookPress = (amenity: Amenity) => {
        setSelectedAmenity(amenity);
        setBookingModalVisible(true);
    };

    // Calculate reserved hours for the selected amenity and date
    const reservedHours = useMemo(() => {
        if (!selectedAmenity) return new Set<number>();

        const hours = new Set<number>();
        reservations?.forEach(res => {
            // Check if reservation is for this amenity
            if (res.amenity_id !== selectedAmenity.id) return;

            // Check if reservation is for this date (Local check)
            const resDate = new Date(res.date);
            const localYMD = `${resDate.getFullYear()}-${String(resDate.getMonth() + 1).padStart(2, '0')}-${String(resDate.getDate()).padStart(2, '0')}`;

            if (localYMD === selectedDate) {
                // Add the hour to the set
                hours.add(resDate.getHours());
            }
        });
        return hours;
    }, [reservations, selectedDate, selectedAmenity]);

    // Helper to check if a slot is disabled (past time)
    const isSlotDisabled = (slotValue: string) => {
        const [slotHourString] = slotValue.split(':');
        const slotHour = parseInt(slotHourString);

        // Check if already reserved
        if (reservedHours.has(slotHour)) return true;

        const d = new Date();
        const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

        // Check if past time (only for today)
        if (selectedDate === today) {
            const currentHour = d.getHours();
            // Disable if slot hour is <= current hour
            return slotHour <= currentHour;
        }
        return false;
    };

    const getMinDate = () => {
        const d = new Date();
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    };

    return (
        <ScreenWrapper>
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                <View className="mb-6">
                    <Text className="text-4xl font-bold text-primary">Amenities</Text>
                    <Text className="text-lg text-slate-500 mt-1">Select a date to view and book</Text>
                </View>

                <Calendar
                    onDayPress={(day: DateData) => setSelectedDate(day.dateString)}
                    markedDates={markedDates}
                    minDate={getMinDate()}
                    theme={{
                        selectedDayBackgroundColor: '#0D486C',
                        todayTextColor: '#0D486C',
                        arrowColor: '#0D486C',
                        dotColor: '#0D486C',
                        textDisabledColor: '#CBD5E1', // Gray out disabled days
                    }}
                    style={{ borderRadius: 12, marginBottom: 20, elevation: 2 }}
                />

                {/* Daily Reservations */}
                <View className="mb-8">
                    <Text className="text-xl font-bold text-slate-800 mb-3">
                        Reservations for {new Date(selectedDate + 'T00:00:00').toLocaleDateString()}
                    </Text>
                    {dailyReservations.length > 0 ? (
                        dailyReservations.map(res => (
                            <Card key={res.id} className="mb-3 border-l-4 border-l-primary py-4">
                                <View className="flex-row justify-between items-center">
                                    <View>
                                        <Text className="text-lg font-bold text-slate-800">{res.amenity.name}</Text>
                                        <Text className="text-slate-500 text-sm mt-1">
                                            {new Date(res.date).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', hour12: true })}
                                        </Text>
                                    </View>
                                    <View className="px-3 py-1.5 bg-green-100 rounded-lg">
                                        <Text className="text-sm font-bold text-green-700 uppercase tracking-wide">{res.status}</Text>
                                    </View>
                                </View>
                            </Card>
                        ))
                    ) : (
                        <Text className="text-slate-400 italic text-base">No reservations for this day.</Text>
                    )}
                </View>

                {/* Amenities List */}
                <Text className="text-2xl font-bold text-slate-800 mb-4">Book an Amenity</Text>
                {amenities?.map(amenity => (
                    <Card key={amenity.id} className="mb-6 p-0 overflow-hidden border-0 shadow-sm bg-white rounded-3xl">
                        <View className="w-full h-48 bg-slate-200">
                            {amenity.photo_url ? (
                                <Image source={{ uri: amenity.photo_url }} className="w-full h-full" resizeMode="cover" />
                            ) : (
                                <View className="w-full h-full items-center justify-center bg-slate-100">
                                    <MaterialCommunityIcons name="image-off" size={40} color="#CBD5E1" />
                                </View>
                            )}
                        </View>

                        <View className="p-6">
                            <View className="flex-row justify-between items-start mb-4">
                                <View className="flex-1 mr-4">
                                    <Text className="font-bold text-2xl text-slate-800 mb-1">{amenity.name}</Text>
                                    <Text className="text-slate-500 text-base">Max {amenity.capacity} people</Text>
                                </View>
                                <View className="bg-primary/10 p-2 rounded-full">
                                    <MaterialCommunityIcons name="clock-outline" size={24} color="#0D486C" />
                                </View>
                            </View>

                            <Button
                                title="Book Slot"
                                className="w-full py-4 rounded-2xl"
                                textClassName="text-lg font-bold"
                                onPress={() => handleBookPress(amenity)}
                            />
                        </View>
                    </Card>
                ))}
            </ScrollView>

            {/* Booking Modal */}
            <Modal
                visible={bookingModalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setBookingModalVisible(false)}
            >
                <View className="flex-1 justify-end bg-black/50">
                    <View className="bg-white rounded-t-3xl p-6 h-[70%]">
                        <View className="flex-row justify-between items-center mb-6">
                            <Text className="text-2xl font-bold text-slate-800">
                                Book {selectedAmenity?.name}
                            </Text>
                            <TouchableOpacity onPress={() => setBookingModalVisible(false)}>
                                <MaterialCommunityIcons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <Text className="text-slate-500 mb-4">
                            Select a time for {new Date(selectedDate).toLocaleDateString(undefined, { timeZone: 'UTC' })}
                        </Text>

                        <ScrollView className="mb-6">
                            <View className="flex-row flex-wrap justify-between">
                                {TIME_SLOTS.map(slot => {
                                    const disabled = isSlotDisabled(slot.value);
                                    return (
                                        <TouchableOpacity
                                            key={slot.value}
                                            onPress={() => !disabled && setSelectedTime(slot.value)}
                                            disabled={disabled}
                                            className={`w-[30%] py-3 mb-3 rounded-xl border items-center ${selectedTime === slot.value
                                                ? 'bg-primary border-primary'
                                                : 'bg-white border-slate-200'
                                                } ${disabled ? 'opacity-40 bg-slate-100' : ''}`}
                                        >
                                            <Text className={`font-bold ${selectedTime === slot.value ? 'text-white' : 'text-slate-600'
                                                } ${disabled ? 'text-slate-400' : ''}`}>
                                                {slot.label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </View>
                        </ScrollView>

                        <Button
                            title={bookMutation.isPending ? "Booking..." : "Confirm Booking"}
                            onPress={() => bookMutation.mutate()}
                            disabled={!selectedTime || bookMutation.isPending}
                            isLoading={bookMutation.isPending}
                        />
                    </View>
                </View>
            </Modal>
        </ScreenWrapper>
    );
}
