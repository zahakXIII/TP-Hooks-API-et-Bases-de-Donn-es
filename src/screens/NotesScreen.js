import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TextInput, Button, FlatList, StyleSheet, Pressable } from 'react-native';
import { initDB, getNotes, addNote, updateNote, deleteNote } from '../database/database';

export default function NotesScreen() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());

  const refresh = async () => {
    const data = await getNotes();
    setNotes(data);
  };

  useEffect(() => {
    (async () => {
      await initDB();
      await refresh();
    })();
  }, []);

  const handleSave = async () => {
    const value = text.trim();
    if (!value) return;
    if (editingId) {
      await updateNote(editingId, value);
      setEditingId(null);
    } else {
      await addNote(value);
    }
    setText('');
    await refresh();
  };

  const handleEdit = (note) => {
    setText(note.text);
    setEditingId(note.id);
  };

  const handleDelete = async (id) => {
    await deleteNote(id);
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    await refresh();
  };

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleBulkDelete = async () => {
    if (!selectedIds.size) return;
    await Promise.all([...selectedIds].map((id) => deleteNote(id)));
    setSelectedIds(new Set());
    await refresh();
  };

  const isEditing = useMemo(() => Boolean(editingId), [editingId]);

  const renderItem = ({ item }) => (
    <View style={styles.noteRow}>
      <Pressable onPress={() => toggleSelect(item.id)} style={styles.selector}>
        {selectedIds.has(item.id) && <View style={styles.selectorDot} />}
      </Pressable>
      <Text style={styles.noteText} onPress={() => handleEdit(item)}>{item.text}</Text>
      <View style={styles.rowActions}>
        <Button title="Edit" onPress={() => handleEdit(item)} />
        <Button title="Del" color="#c00" onPress={() => handleDelete(item.id)} />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notes (SQLite)</Text>
      <View style={styles.inputRow}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder={isEditing ? 'Modifier la note' : 'Saisir une note'}
          style={styles.input}
        />
        <Button title={isEditing ? 'Enregistrer' : 'Ajouter'} onPress={handleSave} />
      </View>
      <View style={styles.bulkRow}>
        <Button title="Supprimer la sélection" color="#b00" onPress={handleBulkDelete} disabled={!selectedIds.size} />
        {isEditing && <Button title="Annuler" color="#555" onPress={() => { setEditingId(null); setText(''); }} />}
      </View>
      <FlatList
        data={notes}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={<Text style={styles.empty}>Aucune note.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f8f8f8',
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#fff',
  },
  noteRow: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  noteText: {
    fontSize: 16,
    flex: 1,
  },
  rowActions: {
    flexDirection: 'row',
    gap: 8,
  },
  selector: {
    width: 22,
    height: 22,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#666',
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectorDot: {
    width: 12,
    height: 12,
    borderRadius: 3,
    backgroundColor: '#0066cc',
  },
  separator: {
    height: 8,
  },
  empty: {
    paddingVertical: 12,
    color: '#666',
  },
  bulkRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
});
