import { useEffect, useState } from "react";
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Task = {
  id: string;
  title: string;
  done: boolean;
};

export default function HomeScreen() {
  const [text, setText] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    const data = await AsyncStorage.getItem("tasks");
    if (data) setTasks(JSON.parse(data));
  }

  async function saveTasks(newTasks: Task[]) {
    setTasks(newTasks);
    await AsyncStorage.setItem("tasks", JSON.stringify(newTasks));
  }

  function addTask() {
    if (text.trim() === "") return;

    if (editId) {
      const updated = tasks.map((t) =>
        t.id === editId ? { ...t, title: text } : t
      );
      setEditId(null);
      setText("");
      saveTasks(updated);
      return;
    }

    const newTask: Task = {
      id: Date.now().toString(),
      title: text,
      done: false,
    };

    saveTasks([...tasks, newTask]);
    setText("");
  }

  function removeTask(id: string) {
    const updated = tasks.filter((t) => t.id !== id);
    saveTasks(updated);
  }

  function toggleDone(id: string) {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, done: !t.done } : t
    );
    saveTasks(updated);
  }

  function startEdit(task: Task) {
    setText(task.title);
    setEditId(task.id);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Lista de Tarefas</Text>

      <TextInput
        style={styles.input}
        placeholder="Digite uma tarefa..."
        value={text}
        onChangeText={setText}
      />

      <TouchableOpacity style={styles.button} onPress={addTask}>
        <Text style={styles.buttonText}>
          {editId ? "Atualizar" : "Adicionar"}
        </Text>
      </TouchableOpacity>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.task}>

            <TouchableOpacity onPress={() => toggleDone(item.id)}>
              <Text
                style={[
                  styles.taskText,
                  item.done && styles.doneText,
                ]}
              >
                {item.title}
              </Text>
            </TouchableOpacity>

            <View style={styles.actions}>

              <TouchableOpacity onPress={() => toggleDone(item.id)}>
                <Ionicons
                  name={item.done ? "checkmark-circle" : "checkmark-circle-outline"}
                  size={22}
                  color="#16a34a"
                />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => startEdit(item)}>
                <Ionicons name="pencil-outline" size={22} color="#2563eb" />
              </TouchableOpacity>

              <TouchableOpacity onPress={() => removeTask(item.id)}>
                <Ionicons name="trash-outline" size={22} color="red" />
              </TouchableOpacity>

            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#f5f3ff",
  },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#5b21b6",
  },

  input: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 10,
  },

  button: {
    backgroundColor: "#6d28d9",
    padding: 12,
    borderRadius: 10,
    marginBottom: 20,
  },

  buttonText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },

  task: {
    flexDirection: "row",
    justifyContent: "space-between",
    backgroundColor: "#fff",
    padding: 15,
    marginBottom: 10,
    borderRadius: 12,
    alignItems: "center",
  },

  taskText: {
    fontSize: 16,
  },

  doneText: {
    textDecorationLine: "line-through",
    color: "#999",
  },

  actions: {
    flexDirection: "row",
    gap: 15,
    alignItems: "center",
  },
});