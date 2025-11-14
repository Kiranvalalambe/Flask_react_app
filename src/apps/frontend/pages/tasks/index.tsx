import React, { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

import Button from 'frontend/components/button';
import FormControl from 'frontend/components/form-control';
import Input from 'frontend/components/input';
import { ButtonKind, ButtonType } from 'frontend/types/button';
import { PaginationResult, Task } from 'frontend/types';
import { TaskService } from 'frontend/services';
import { getAccessTokenFromStorage } from 'frontend/utils/storage-util';

const taskService = new TaskService();

const TasksPage: React.FC = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setLoading] = useState(false);
  const [page] = useState(1);
  const [size] = useState(10);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const accessToken = useMemo(() => getAccessTokenFromStorage(), []);

  const loadTasks = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const response = await taskService.list(accessToken, page, size);
      const data = response.data as PaginationResult<Task>;
      setTasks(data?.items ?? []);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [accessToken, page, size]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const onCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) return;

    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!description.trim()) {
      toast.error('Description is required');
      return;
    }
    setLoading(true);
    try {
      await taskService.create(accessToken, title.trim(), description.trim());
      setTitle('');
      setDescription('');
      await loadTasks();
      toast.success('Task created');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const startEditing = (task: Task) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditDescription(task.description);
  };

  const cancelEditing = () => {
    setEditingTaskId(null);
    setEditTitle('');
    setEditDescription('');
  };

  const onUpdateTask = async (taskId: string) => {
    if (!accessToken) return;
    if (!editTitle.trim()) {
      toast.error('Title is required');
      return;
    }
    if (!editDescription.trim()) {
      toast.error('Description is required');
      return;
    }
    setLoading(true);
    try {
      await taskService.update(accessToken, taskId, editTitle.trim(), editDescription.trim());
      await loadTasks();
      cancelEditing();
      toast.success('Task updated');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const onDeleteTask = async (taskId: string) => {
    if (!accessToken) return;
    setLoading(true);
    try {
      await taskService.delete(accessToken, taskId);
      await loadTasks();
      toast.success('Task deleted');
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <h2 className="mb-6 text-2xl font-semibold text-black dark:text-white">Tasks</h2>

      <form onSubmit={onCreateTask} className="mb-8 rounded-md border border-stroke bg-white p-6 dark:border-strokedark dark:bg-boxdark">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormControl label="Title">
            <Input
              placeholder="Enter task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </FormControl>
          <FormControl label="Description">
            <textarea
              className="form-input w-full"
              placeholder="Enter task description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </FormControl>
        </div>
        <div className="mt-4 flex justify-end">
          <Button type={ButtonType.SUBMIT} isLoading={isLoading}>
            Add Task
          </Button>
        </div>
      </form>

      <div className="rounded-md border border-stroke bg-white p-6 dark:border-strokedark dark:bg-boxdark">
        <h3 className="mb-4 text-lg font-semibold">Task List</h3>
        {isLoading && <div className="py-2 text-sm text-body">Loading...</div>}
        {!isLoading && tasks.length === 0 && (
          <div className="py-2 text-sm text-body">No tasks yet. Create your first task above.</div>
        )}

        <ul className="space-y-4">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex flex-col gap-3 rounded border border-stroke p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              {editingTaskId === task.id ? (
                <div className="w-full">
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <Input value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                    <textarea
                      className="form-input w-full"
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <p className="text-base font-medium text-black dark:text-white">{task.title}</p>
                  <p className="text-sm text-body">{task.description}</p>
                </div>
              )}

              <div className="flex gap-3">
                {editingTaskId === task.id ? (
                  <>
                    <Button
                      kind={ButtonKind.PRIMARY}
                      isLoading={isLoading}
                      onClick={() => onUpdateTask(task.id)}
                    >
                      Save
                    </Button>
                    <Button kind={ButtonKind.TERTIARY} onClick={cancelEditing}>
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <Button kind={ButtonKind.SECONDARY} onClick={() => startEditing(task)}>
                      <span className="text-primary">Edit</span>
                    </Button>
                    <Button kind={ButtonKind.TERTIARY} onClick={() => onDeleteTask(task.id)}>
                      Delete
                    </Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TasksPage;

