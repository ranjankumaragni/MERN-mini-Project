import React, { useState } from 'react'

export default function App(){
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if(!file) return alert('Choose a file')
    const fd = new FormData()
    fd.append('file', file)
    setLoading(true)
    try{
      const res = await fetch('http://localhost:5000/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if(res.ok){
        // redirect to view page on server
        window.location.href = data.viewUrl
      } else {
        alert(data.error || 'Upload failed')
      }
    }catch(err){
      console.error(err)
      alert('Upload error')
    }finally{ setLoading(false) }
  }

  return (
    <div style={{maxWidth:800,margin:'40px auto',fontFamily:'Arial,Helvetica,Segoe UI'}}>
      <h1>MERN File Share</h1>
      <form onSubmit={submit}>
        <div style={{marginBottom:12}}>
          <input type="file" onChange={e=>setFile(e.target.files[0])} />
        </div>
        <button type="submit" disabled={loading}>{loading? 'Uploading...' : 'Upload'}</button>
      </form>
      <p style={{marginTop:20}}>After upload you'll be redirected to a page where the file can be viewed/downloaded.</p>
    </div>
  )
}
