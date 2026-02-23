import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { VideoPlayer } from './components/video-player'

function App() {
  const vimeoUrl = "https://vimeo.com/1167223584?share=copy&fl=sv&fe=ci"
  return (
    <>
      <VideoPlayer videoUrl={vimeoUrl}/>
    </>
  )
}

export default App
