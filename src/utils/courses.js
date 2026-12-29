// Shared by the student dashboard and "My learning", so both agree on order and status.
export const fallbackCourseImage = '/images/photo-1517694712202-14dd9538aa97.jpg'

export const courseStatus = course =>
  course.progress >= 100 ? 'completed' : course.progress > 0 || course.last_activity_at ? 'started' : 'new'

const studiedAt = course => (course.last_activity_at ? new Date(course.last_activity_at).getTime() : 0)

/** Unfinished courses first, most recently studied at the top. */
export const sortCourses = courses =>
  [...courses].sort((a, b) => (a.progress >= 100) - (b.progress >= 100) || studiedAt(b) - studiedAt(a))
