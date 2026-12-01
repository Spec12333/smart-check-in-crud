"use client";

import { useEffect, useState, type SubmitEvent } from "react";
import { Icon } from "@/components/icon";
import { createCourse, deleteCourse, getCourseById, getCourses, updateCourse, type Course } from "@/lib/api";

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [selected, setSelected] = useState<Course | null>(null);
  const [mode, setMode] = useState<"create" | "edit" | "view">("create");

  useEffect(() => {
    getCourses().then(setCourses);
  }, []);

  async function openCourse(id: number, nextMode: "edit" | "view") {
    const course = await getCourseById(id);
    setSelected(course);
    setMode(nextMode);
  }

  async function handleSave(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = new FormData(event.currentTarget);
    const values = {
      name: String(form.get("name")),
      description: String(form.get("description")),
    };

    let course: Course;

    if (mode === "edit" && selected) {
      course = await updateCourse(selected.id, values);
    } else {
      course = await createCourse(values);
    }

    const courses = await getCourses();
    setCourses(courses);
    setSelected(course);
    setMode("view");
  }

  async function handleDelete(id: number) {
    await deleteCourse(id);

    const courses = await getCourses();
    setCourses(courses);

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
          <h1>Courses</h1>
          <p className="page-description">All Academy courses in one place.</p>
        </div>
        <button className="button primary" onClick={() => { setSelected(null); setMode("create"); }}>
          <Icon name="plus" />Add course
        </button>
      </header>

      <div className="content-grid">
        <section className="list-section" aria-label="Courses list">
          <div className="section-heading">
            <h2>All courses</h2>
            {courses && <span className="count-badge">{courses.length}</span>}
          </div>
          {courses === null ? (
            <div className="empty-card">Loading courses…</div>
          ) : courses.length === 0 ? (
            <div className="empty-card"><span className="panel-icon"><Icon name="book" /></span><h2>No courses yet</h2><p>Add your first course using the form.</p></div>
          ) : (
            <div className="course-grid">
              {courses.map((course) => (
                <article key={course.id} className={`course-card ${selected?.id === course.id ? "selected-card" : ""}`}>
                  <div className="course-card-top"><span className="course-icon"><Icon name="book" /></span><span className="count-badge">Course #{course.id}</span></div>
                  <button className="course-name" onClick={() => openCourse(course.id, "view")}>{course.name}</button>
                  <p className="course-description">{course.description || "No description provided."}</p>
                  <div className="course-card-actions">
                    <button className="text-button" onClick={() => openCourse(course.id, "view")}>View course</button>
                    <div className="row-actions">
                      <button className="icon-button" aria-label={`Edit ${course.name}`} title="Edit course" onClick={() => openCourse(course.id, "edit")}><Icon name="edit" /></button>
                      <button className="icon-button danger" aria-label={`Delete ${course.name}`} title="Delete course" onClick={() => handleDelete(course.id)}><Icon name="trash" /></button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className="editor-panel" aria-labelledby="course-panel-title">
          <div className="panel-heading">
            <span className="panel-icon"><Icon name="book" /></span>
            <h2 id="course-panel-title">{mode === "create" ? "Add course" : mode === "edit" ? "Edit course" : "Course details"}</h2>
          </div>
          {mode === "view" && selected ? (
            <>
              <dl className="details-list">
                <div><dt>Course name</dt><dd>{selected.name}</dd></div>
                <div><dt>Description</dt><dd className="detail-description">{selected.description || "No description provided."}</dd></div>
                <div><dt>ID</dt><dd>#{selected.id}</dd></div>
                <div><dt>Created</dt><dd>{new Date(selected.createdAt).toLocaleString("en-GB")}</dd></div>
                <div><dt>Updated</dt><dd>{new Date(selected.updatedAt).toLocaleString("en-GB")}</dd></div>
              </dl>
              <div className="form-actions">
                <button className="button" onClick={() => { setSelected(null); setMode("create"); }}>Close</button>
                <button className="button primary" onClick={() => setMode("edit")}><Icon name="edit" />Edit course</button>
              </div>
            </>
          ) : (
            <form key={`${mode}-${selected?.id ?? "new"}`} onSubmit={handleSave}>
              <fieldset disabled={courses === null}>
                <label htmlFor="course-name">Course name</label>
                <input id="course-name" name="name" placeholder="e.g. Web Development" defaultValue={mode === "edit" ? selected?.name : ""} required />
                <label htmlFor="course-description">Description<span className="optional-label">Optional</span></label>
                <textarea id="course-description" name="description" placeholder="What will students learn?" rows={5} defaultValue={mode === "edit" ? selected?.description ?? "" : ""} />
                <div className="form-actions">
                  <button className="button" type="reset" onClick={() => { if (selected) setMode("view"); }}>Cancel</button>
                  <button className="button primary" type="submit">{mode === "edit" ? "Save changes" : "Add course"}</button>
                </div>
              </fieldset>
            </form>
          )}
        </aside>
      </div>
    </>
  );
}
