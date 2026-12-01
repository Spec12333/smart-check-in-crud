"use client";

import { useEffect, useState, type SubmitEvent } from "react";
import { Icon } from "@/components/icon";
import {
  createUser, deleteUser, getUserById, getUsers, updateUser,
  type CreateUserBody, type Role, type UpdateUser, type User,
} from "@/lib/api";

export default function UsersPage() {
  const [users, setUsers] = useState<User[] | null>(null);
  const [selected, setSelected] = useState<User | null>(null);
  const [mode, setMode] = useState<"create" | "edit" | "view">("create");

  useEffect(() => {
    getUsers().then(setUsers);
  }, []);

  async function openUser(id: number, nextMode: "edit" | "view") {
    const user = await getUserById(id);
    setSelected(user);
    setMode(nextMode);
  }

  async function handleSave(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const values: CreateUserBody = {
      name: String(form.get("name")),
      email: String(form.get("email")),
      password: String(form.get("password")),
      role: form.get("role") as Role,
    };

    let user: User;

    if (mode === "edit" && selected) {
      const changes: UpdateUser = { ...values };

      // Do not change the password when the field is empty.
      if (changes.password === "") {
        delete changes.password;
      }

      user = await updateUser(selected.id, changes);
    } else {
      user = await createUser(values);
    }

    const users = await getUsers();
    setUsers(users);
    setSelected(user);
    setMode("view");
  }

  async function handleDelete(id: number) {
    await deleteUser(id);

    const users = await getUsers();
    setUsers(users);

    if (selected?.id === id) {
      setSelected(null);
      setMode("create");
    }
  }

  return (
    <>
      <header className="page-header">
        <div>
          <p className="eyebrow">Academy management</p>
          <h1>Users</h1>
          <p className="page-description">Manage user accounts and roles.</p>
        </div>
        <button className="button primary" onClick={() => { setSelected(null); setMode("create"); }}>
          <Icon name="plus" />Add user
        </button>
      </header>

      <div className="content-grid">
        <section className="list-section" aria-label="Users list">
          <div className="section-heading">
            <h2>All users</h2>
            {users && <span className="count-badge">{users.length}</span>}
          </div>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th scope="col">User</th>
                  <th scope="col">Email</th>
                  <th scope="col">Role</th>
                  <th scope="col" className="actions-heading">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users?.map((user) => (
                  <tr key={user.id} className={selected?.id === user.id ? "selected-row" : ""}>
                    <td>
                      <div className="user-cell">
                        <span className="avatar" aria-hidden="true">
                          {user.name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}
                        </span>
                        <div>
                          <button className="name-button" onClick={() => openUser(user.id, "view")}>{user.name}</button>
                          <span className="record-id">User #{user.id}</span>
                        </div>
                      </div>
                    </td>
                    <td className="email-cell">{user.email}</td>
                    <td><span className={`role-badge ${user.role.toLowerCase()}`}>{user.role.charAt(0) + user.role.slice(1).toLowerCase()}</span></td>
                    <td>
                      <div className="row-actions">
                        <button className="icon-button" aria-label={`View ${user.name}`} title="View user" onClick={() => openUser(user.id, "view")}><Icon name="eye" /></button>
                        <button className="icon-button" aria-label={`Edit ${user.name}`} title="Edit user" onClick={() => openUser(user.id, "edit")}><Icon name="edit" /></button>
                        <button className="icon-button danger" aria-label={`Delete ${user.name}`} title="Delete user" onClick={() => handleDelete(user.id)}><Icon name="trash" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {users === null ? (
              <p className="empty-state">Loading users…</p>
            ) : users.length === 0 && <p className="empty-state">No users yet. Add your first user.</p>}
          </div>
        </section>

        <aside className="editor-panel" aria-labelledby="user-panel-title">
          <div className="panel-heading">
            <span className="panel-icon"><Icon name="users" /></span>
            <h2 id="user-panel-title">{mode === "create" ? "Add user" : mode === "edit" ? "Edit user" : "User details"}</h2>
          </div>
          {mode === "view" && selected ? (
            <>
              <dl className="details-list">
                <div><dt>Name</dt><dd>{selected.name}</dd></div>
                <div><dt>Email</dt><dd>{selected.email}</dd></div>
                <div><dt>Role</dt><dd><span className={`role-badge ${selected.role.toLowerCase()}`}>{selected.role.charAt(0) + selected.role.slice(1).toLowerCase()}</span></dd></div>
                <div><dt>ID</dt><dd>#{selected.id}</dd></div>
                <div><dt>Created</dt><dd>{new Date(selected.createdAt).toLocaleString("en-GB")}</dd></div>
                <div><dt>Updated</dt><dd>{new Date(selected.updatedAt).toLocaleString("en-GB")}</dd></div>
              </dl>
              <div className="form-actions">
                <button className="button" onClick={() => { setSelected(null); setMode("create"); }}>Close</button>
                <button className="button primary" onClick={() => setMode("edit")}><Icon name="edit" />Edit user</button>
              </div>
            </>
          ) : (
            <form key={`${mode}-${selected?.id ?? "new"}`} onSubmit={handleSave}>
              <fieldset disabled={users === null}>
                <label htmlFor="user-name">Full name</label>
                <input id="user-name" name="name" placeholder="e.g. David Sargsyan" defaultValue={mode === "edit" ? selected?.name : ""} required />
                <label htmlFor="user-email">Email address</label>
                <input id="user-email" name="email" type="email" placeholder="name@example.com" defaultValue={mode === "edit" ? selected?.email : ""} required />
                <label htmlFor="user-password">Password{mode === "edit" && <span className="optional-label">Optional</span>}</label>
                <input id="user-password" name="password" type="password" autoComplete="new-password" placeholder={mode === "edit" ? "Leave blank to keep current" : "Enter a password"} required={mode === "create"} />
                <label htmlFor="user-role">Role</label>
                <select id="user-role" name="role" defaultValue={mode === "edit" ? selected?.role : "STUDENT"}>
                  <option value="STUDENT">Student</option>
                  <option value="LECTURER">Lecturer</option>
                  <option value="STAFF">Staff</option>
                </select>
                <div className="form-actions">
                  <button className="button" type="reset" onClick={() => { if (selected) setMode("view"); }}>Cancel</button>
                  <button className="button primary" type="submit">{mode === "edit" ? "Save changes" : "Add user"}</button>
                </div>
              </fieldset>
            </form>
          )}
        </aside>
      </div>
    </>
  );
}
