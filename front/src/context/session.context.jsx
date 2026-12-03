import { createContext, useContext, useState } from "react"
import { jwtDecode } from "jwt-decode"
import { toast } from "sonner"

export const context = createContext()

export function useSession() {
    return useContext(context)
}

function leerSesion() {
    const user = JSON.parse(localStorage.getItem("user") || "null")
    if (!user?.token) return null

    try {
        const { exp } = jwtDecode(user.token)
        if (exp * 1000 < Date.now()) { // exp está en segundos, Date.now() en milisegundos
        localStorage.removeItem("user")
        return null
        }
        return user
    } catch {
        localStorage.removeItem("user")// token inválido
        return null
    }
}

export function SessionProvider({ children }) {

    const [user, setUser] = useState(leerSesion)

    const login = (userData) => {
        localStorage.setItem("user", JSON.stringify(userData))
        setUser(userData)
        toast.success(`Inicio de sesión exitoso. Bienvenido ${userData.username}`)
    }

    const logout = () => {
        localStorage.removeItem("user")
        setUser(null)
        toast.info('Cerraste sesión')
    }

    const rol = () => {
        if (user?.token){
            const payload = jwtDecode(user?.token)
            // toast.warning('Rol de admin verificado correctamente')
            return payload.rol
        }
    }
    

    return (
        <context.Provider value={{ user, login, logout, rol  }}>
        {children}
        </context.Provider>
    )
}