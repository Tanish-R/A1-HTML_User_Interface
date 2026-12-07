"use client";
import { useState } from "react";
import axios from "axios";
import "../lab5/tailwind.css";

const HTTP_SERVER = process.env.NEXT_PUBLIC_HTTP_SERVER;
const TODOS_API = `${HTTP_SERVER}/lab6/todos`;

const BUTTON = "rounded border border-neutral-600 px-4 py-1.5 text-white";

type Todo = { _id: string; title: string; completed: boolean };

export default function Lab6Todos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("Learn Mongoose");
  const [showCompleted, setShowCompleted] = useState(false);

  const fetchTodos = async (completedOnly = showCompleted) => {
    const url = completedOnly ? `${TODOS_API}?completed=true` : TODOS_API;
    const response = await axios.get(url);
    setTodos(response.data);
    setShowCompleted(completedOnly);
  };
  const createTodo = async () => {
    await axios.post(TODOS_API, { title, completed: false });
    fetchTodos(false);
  };
  const toggleCompleted = async (todo: Todo) => {
    await axios.put(`${TODOS_API}/${todo._id}`, {
      completed: !todo.completed,
    });
    fetchTodos();
  };
  const deleteTodo = async (todo: Todo) => {
    await axios.delete(`${TODOS_API}/${todo._id}`);
    fetchTodos();
  };

  return (
    <div id="wd-lab6-todos">
      <h3 className="mb-4 mt-4 text-2xl font-semibold">
        Lab 6 todos (Mongoose CRUD)
      </h3>
      <div className="mb-4 flex flex-wrap gap-3">
        <button
          type="button"
          id="wd-lab6-find-all-todos"
          className={`${BUTTON} bg-blue-600`}
          onClick={() => fetchTodos(false)}
        >
          Find all
        </button>
        <button
          type="button"
          id="wd-lab6-find-completed-todos"
          className={`${BUTTON} bg-blue-600`}
          onClick={() => fetchTodos(true)}
        >
          Find completed
        </button>
        <button
          type="button"
          id="wd-lab6-create-todo"
          className={`${BUTTON} bg-green-600`}
          onClick={createTodo}
        >
          Create
        </button>
      </div>
      <input
        id="wd-lab6-todo-title"
        className="mb-4 w-72 rounded border border-neutral-300 px-3 py-1.5"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />
      <ul className="m-0 max-w-md list-none p-0">
        {todos.map((todo) => (
          <li
            key={todo._id}
            className="flex items-center gap-3 border-b border-neutral-200 py-1.5"
          >
            <input
              type="checkbox"
              id={`wd-lab6-todo-completed-${todo._id}`}
              checked={todo.completed}
              onChange={() => toggleCompleted(todo)}
            />
            <span className={todo.completed ? "line-through" : ""}>
              {todo.title}
            </span>
            <button
              type="button"
              id={`wd-lab6-delete-todo-${todo._id}`}
              className="ms-auto rounded bg-red-600 px-2 py-0.5 text-sm text-white"
              onClick={() => deleteTodo(todo)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      <hr className="mt-4" />
    </div>
  );
}
