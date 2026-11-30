import { mount } from 'svelte'
import './app.css'
import App from './App.svelte'
import { installMusic } from './core/music.svelte'

installMusic()

export default mount(App, { target: document.getElementById('app')! })
