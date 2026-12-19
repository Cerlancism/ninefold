'use client'
import {createContext,useContext} from 'react'
import {en} from '../lib/language.js'

export const TextContext=createContext(en)
export const useText=()=>useContext(TextContext)
