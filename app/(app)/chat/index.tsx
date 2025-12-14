import React, { useRef, useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator, Keyboard } from 'react-native';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';

import { ScreenWrapper } from '@/components/ui/ScreenWrapper';
import client from '@/api/client';
import { useAuthStore } from '@/store/auth';
import { Message } from '@/types/chat';
import { TouchableWithoutFeedback } from 'react-native';

export default function ChatScreen() {
    const { receiverId, receiverName } = useLocalSearchParams();
    const router = useRouter();
    const { user } = useAuthStore();
    const queryClient = useQueryClient();
    const [inputText, setInputText] = useState('');
    const flatListRef = useRef<FlatList>(null);

    // Determine the target user ID for the chat
    const targetUserId = receiverId ? Number(receiverId) : 1;

    const { data: messages, isLoading } = useQuery({
        queryKey: ['chat'],
        queryFn: async () => {
            const response = await client.get<{ data: Message[] }>('/chat');
            const list = response.data.data || response.data;
            return Array.isArray(list) ? list : [];
        },
        // refetchInterval: 5000, // Poll every 5s for new messages
    });

    const sendMessageMutation = useMutation({
        mutationFn: async (text: string) => {
            // Use dynamic receiver_id if provided, otherwise default to 1 (Admin/Guard)
            const response = await client.post<{ data: Message }>('/chat', {
                content: text,
                receiver_id: targetUserId
            });
            return response.data.data || response.data;
        },
        onMutate: async (text) => {
            await queryClient.cancelQueries({ queryKey: ['chat'] });

            const previousMessages = queryClient.getQueryData<Message[]>(['chat']);

            if (previousMessages && user) {
                const optimisticMessage: Message = {
                    id: Math.random(),
                    content: text,
                    sender_id: user.id,
                    created_at: new Date().toISOString(),
                    sender: { id: user.id, name: user.name }
                };
                queryClient.setQueryData<Message[]>(['chat'], (old) => [optimisticMessage, ...(old || [])]);
            }

            return { previousMessages };
        },
        onError: (err, newTodo, context) => {
            queryClient.setQueryData(['chat'], context?.previousMessages);
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ['chat'] });
        },
    });

    const onSend = () => {
        if (!inputText.trim()) return;
        sendMessageMutation.mutate(inputText);
        setInputText('');
    };

    const renderItem = ({ item }: { item: Message }) => {
        const isMe = item.sender_id === user?.id;
        return (
            <View className={`mb-3 ${isMe ? 'items-end' : 'items-start'}`}>
                <View className={`px-4 py-2 rounded-2xl max-w-[80%] ${isMe ? 'bg-primary rounded-tr-none' : 'bg-slate-200 rounded-tl-none'}`}>
                    {!isMe && <Text className="text-xs text-slate-500 mb-1">{item.sender.name}</Text>}
                    <Text className={isMe ? 'text-white' : 'text-slate-800'}>{item.content}</Text>
                </View>
                <Text className="text-xs text-slate-400 mt-1 px-1">
                    {new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
            </View>
        );
    };

    return (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
            <View className="flex-1 bg-slate-50">
                <ScreenWrapper className="pb-0" bg="bg-slate-50">
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
                        className="flex-1"
                        keyboardVerticalOffset={40}
                    >
                        <View className="mb-4 border-b border-slate-200 pb-2 flex-row items-center">
                            {receiverId && (
                                <TouchableOpacity onPress={() => router.back()} className="mr-3">
                                    <MaterialCommunityIcons name="arrow-left" size={24} color="#0D486C" />
                                </TouchableOpacity>
                            )}
                            <Text className="text-2xl font-bold text-primary">
                                {receiverName ? `Chat with ${receiverName}` : 'Community Chat'}
                            </Text>
                        </View>

                        {isLoading ? (
                            <ActivityIndicator size="large" color="#0D486C" className="flex-1" />
                        ) : (
                            <FlatList
                                ref={flatListRef}
                                data={messages}
                                renderItem={renderItem}
                                keyExtractor={(item) => item.id.toString()}
                                inverted
                                contentContainerStyle={{ paddingVertical: 10 }}
                            />
                        )}

                        <View className="flex-row items-center py-4 bg-slate-50">
                            <TextInput
                                className="flex-1 bg-white border border-slate-200 rounded-full px-4 py-3 mr-2"
                                placeholder="Type a message..."
                                value={inputText}
                                onChangeText={setInputText}
                                multiline
                            />
                            <TouchableOpacity
                                onPress={onSend}
                                disabled={!inputText.trim() || sendMessageMutation.isPending}
                                className={`w-12 h-12 rounded-full items-center justify-center ${!inputText.trim() ? 'bg-slate-300' : 'bg-primary'}`}
                            >
                                <MaterialCommunityIcons name="send" size={20} color="white" />
                            </TouchableOpacity>
                        </View>
                    </KeyboardAvoidingView>
                </ScreenWrapper>
            </View>
        </TouchableWithoutFeedback>
    );
}
