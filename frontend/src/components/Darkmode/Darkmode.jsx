import { useEffect, useState } from 'react'
import { MdOutlineWbSunny } from "react-icons/md"
import { LuMoon } from "react-icons/lu";
import "./Darkmode.css"
function Darkmode() {
  const [mode,setMode]=useState(() => localStorage.getItem('theme-preference') || 'darkmode')
  function toggle(){
    if(mode==="darkmode"){
      setMode("lightmode")
    }else{
      setMode("darkmode")
    }
  }
  useEffect(()=>{
document.body.className=mode
    localStorage.setItem('theme-preference', mode)
  },[mode])
  return (
    <button className="darkmodebtn" onClick={()=>{
      toggle()
    }}>{mode==="darkmode"?<MdOutlineWbSunny />:<LuMoon />}</button>
  )
}

export default Darkmode
