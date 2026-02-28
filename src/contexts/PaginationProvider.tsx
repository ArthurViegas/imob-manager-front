import { createContext, useState } from "react";


export const PaginationContext = createContext<any>({});

export const PaginationProvider = ({ children }: any) => {

    const [totalPaginas, setTotalPaginas] = useState(0);
    const [totalRegistros, setTotalRegistros] = useState(0);
    const [paginaAtual, setPaginaAtual] = useState(1);
    const [severity, setSeverity] = useState('success');
    const [msgAlert, setMsgAlert] = useState('');
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [itensPagina, setItensPagina] = useState(10);

    return (
        <PaginationContext.Provider value={{
            setTotalPaginas,
            totalPaginas,
            setTotalRegistros,
            totalRegistros,
            setPaginaAtual,
            paginaAtual,
            setSeverity,
            severity,
            msgAlert, 
            setMsgAlert,
            loading, 
            setLoading,
            open,
            setOpen,
            itensPagina, 
            setItensPagina
        }}>
            {children}
        </PaginationContext.Provider>
    );
}