import React, { useState } from 'react'
import {Link, useNavigate} from 'react-router-dom';

function Register(){
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const navigate = useNavigate()

    const handleRegister=(e)=>{
        e.preventDefault()
        console.log('Register:', {name, email, password})
        navigate('/login', {replace: true})
    }

  return (
    <div className='min-h-screen flex items-center justify-center p-4'>
      <div className='bg-white rounded-2xl shadow-2xl w-full max-w-md p-8'>
        <h1 className='text-3xl font-bold text-center text-gray-800 mb-2'>
            Create Account
        </h1>
        <p className='text-center text-gray-500 mb-8'>
            Join TrustShare today
        </p>

        <form onSubmit={handleRegister} className='space-y-4'>
            <div>
                <label className='block text-sm font-medium text-gray-700 mb-1'>
                    Full Name
                </label>
                <input 
                    type="text"
                    value={name}
                    onChange={(e)=> setName(e.target.value)}
                    required placeholder='Andrew Garfield'
                    className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                 />
            </div>

            <div>
                <label className='block-text-sm font-medium text-gray-700 mb-1'>
                    Email
                </label>
                <input 
                    type="email"
                    value={email}
                    onChange={(e)=> setEmail(e.target.value)}
                    required placeholder='you@example.com'
                    className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                     />
            </div>

            <div>
                <label className='block-text-sm font-medium text-gray-700 mb-1'>
                    Password
                </label>
                <input 
                    type="password"
                    value={password}
                    onChange={(e)=> setPassword(e.target.value)}
                    required placeholder='........'
                    className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                     />
            </div>

            <button
                type='submit'
                className='w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 rounded-lg transition'
            >
                Register
            </button>
        </form>

        <p className='text-center text-sm text-gray-600 mt-6'>
            Already have an account?{' '}
            <Link to="/login" className='text-blue-500 hover:underline font-medium'>
            Sign In
            </Link>
        </p>
      </div>
    </div>
  )
}

export default Register
