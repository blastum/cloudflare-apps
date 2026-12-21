import '../../../shared/styles/controls.css'
import { mountCalculator } from './render'

const formEl = document.querySelector<HTMLFormElement>('#calculator-form')
if (!formEl) {
  throw new Error('Missing calculator form')
}

mountCalculator(formEl)