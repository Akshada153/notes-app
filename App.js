import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  FlatList, StyleSheet, SafeAreaView, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@notes_app_data';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [input, setInput] = useState('');
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      const saved = await AsyncStorage.getItem(STORAGE_KEY);
      if (saved) setNotes(JSON.parse(saved));
    } catch (e) {
      console.log('Failed to load notes', e);
    }
  };

  const saveNotes = async (updatedNotes) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedNotes));
    } catch (e) {
      console.log('Failed to save notes', e);
    }
  };

  const addNote = () => {
    if (input.trim() === '') return;

    if (editingId) {
      // we're editing an existing note
      const updated = notes.map((note) =>
        note.id === editingId
          ? { ...note, text: input, editedAt: Date.now() }
          : note
      );
      setNotes(updated);
      saveNotes(updated);
      setEditingId(null);
    } else {
      // adding a brand new note
      const newNote = { id: Date.now().toString(), text: input, createdAt: Date.now() };
      const updated = [newNote, ...notes];
      setNotes(updated);
      saveNotes(updated);
    }
    setInput('');
  };

  const startEdit = (note) => {
    setInput(note.text);
    setEditingId(note.id);
  };

  const cancelEdit = () => {
    setInput('');
    setEditingId(null);
  };

  const confirmDelete = (id) => {
    Alert.alert(
      'Delete note?',
      'This can\'t be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteNote(id) }
      ]
    );
  };

  const deleteNote = (id) => {
    const updated = notes.filter((note) => note.id !== id);
    setNotes(updated);
    saveNotes(updated);
    if (editingId === id) cancelEdit();
  };

  const timeAgo = (timestamp) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>My Notes {notes.length > 0 ? `(${notes.length})` : ''}</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder={editingId ? 'Editing note...' : 'Write a note...'}
          placeholderTextColor="#5C6270"
          value={input}
          onChangeText={setInput}
        />
        <TouchableOpacity style={styles.addButton} onPress={addNote}>
          <Text style={styles.addButtonText}>{editingId ? 'Save' : 'Add'}</Text>
        </TouchableOpacity>
      </View>

      {editingId && (
        <TouchableOpacity onPress={cancelEdit}>
          <Text style={styles.cancelText}>Cancel editing</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.noteItem}
            onPress={() => startEdit(item)}
            activeOpacity={0.7}
          >
            <View style={styles.noteTextWrap}>
              <Text style={styles.noteText}>{item.text}</Text>
              <Text style={styles.noteTime}>
                {item.editedAt ? `edited ${timeAgo(item.editedAt)}` : timeAgo(item.createdAt)}
              </Text>
            </View>
            <TouchableOpacity onPress={() => confirmDelete(item.id)}>
              <Text style={styles.deleteText}>Delete</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No notes yet — add one above.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F1115',
    paddingHorizontal: 20,
    paddingTop: 10
  },
  header: {
    fontSize: 30,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 20
  },
  inputRow: {
    flexDirection: 'row',
    marginBottom: 6
  },
  input: {
    flex: 1,
    backgroundColor: '#1A1E26',
    borderRadius: 12,
    padding: 14,
    marginRight: 10,
    color: '#FFFFFF',
    fontSize: 15
  },
  addButton: {
    backgroundColor: '#2FE0C6',
    borderRadius: 12,
    paddingHorizontal: 20,
    justifyContent: 'center'
  },
  addButtonText: {
    color: '#0F1115',
    fontWeight: '700',
    fontSize: 15
  },
  cancelText: {
    color: '#2FE0C6',
    fontSize: 13,
    marginBottom: 14
  },
  noteItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#1A1E26',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
    marginTop: 14
  },
  noteTextWrap: {
    flex: 1,
    marginRight: 10
  },
  noteText: {
    fontSize: 15,
    color: '#FFFFFF'
  },
  noteTime: {
    fontSize: 11,
    color: '#5C6270',
    marginTop: 4
  },
  deleteText: {
    color: '#FF6B6B',
    fontWeight: '600',
    fontSize: 13
  },
  emptyText: {
    textAlign: 'center',
    color: '#5C6270',
    marginTop: 60,
    fontSize: 14
  }
});