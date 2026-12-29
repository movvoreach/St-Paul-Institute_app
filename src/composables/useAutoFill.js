// Vite substitutes this single public boolean at build time.
export function useAutoFill(model, props) {
  const enabled = import.meta.env.NUXT_PUBLIC_AUTO_FILL_ENABLED === 'true'
  function fill() {
    if (!enabled) return
    const form = model.value
    if (props.kind === 'discussion') {
      if (!form.course_id && props.courses.length) form.course_id = props.courses[0].id
      if (!form.title) form.title = 'Demo: preparing for the next class'
      if (!form.body) form.body = 'Which topics should we review before the next class?'
    } else if (!form) {
      if (props.kind === 'reply') model.value = 'I suggest reviewing the examples from the last lesson.'
      if (props.kind === 'homework') model.value = 'Sample submission: the attached exercise illustrates the steps discussed in class.'
    }
  }
  return { enabled, fill }
}
