export declare enum TokenType {
    INICIO = "INICIO",
    FIN = "FIN",
    DECLARAR = "DECLARAR",
    SI = "SI",
    ENTONCES = "ENTONCES",
    SINO = "SINO",
    FIN_SI = "FIN_SI",
    MIENTRAS = "MIENTRAS",
    FIN_MIENTRAS = "FIN_MIENTRAS",
    PARA = "PARA",
    FIN_PARA = "FIN_PARA",
    HACER = "HACER",
    HASTA = "HASTA",
    IMPRIMIR = "IMPRIMIR",
    LEER = "LEER",
    Y = "Y",
    O = "O",
    NO = "NO",
    VERDADERO = "VERDADERO",
    FALSO = "FALSO",
    ENTERO = "ENTERO",
    REAL = "REAL",
    TEXTO = "TEXTO",
    BOOLEANO = "BOOLEANO",
    SUMA = "SUMA",
    RESTA = "RESTA",
    MULT = "MULT",
    DIV = "DIV",
    MODULO = "MODULO",
    ASIGNAR = "ASIGNAR",
    IGUAL = "IGUAL",
    NO_IGUAL = "NO_IGUAL",
    MAYOR = "MAYOR",
    MENOR = "MENOR",
    MAYOR_IGUAL = "MAYOR_IGUAL",
    MENOR_IGUAL = "MENOR_IGUAL",
    PAREN_ABIERTO = "PAREN_ABIERTO",
    PAREN_CERRADO = "PAREN_CERRADO",
    COMA = "COMA",
    DOS_PUNTOS = "DOS_PUNTOS",
    NUMERO = "NUMERO",
    CADENA = "CADENA",
    IDENTIFICADOR = "IDENTIFICADOR",
    EOF = "EOF",
    NUEVA_LINEA = "NUEVA_LINEA"
}
export interface Token {
    type: TokenType;
    value: string;
    line: number;
    column: number;
}
export declare class Lexer {
    private source;
    private position;
    private line;
    private column;
    private tokens;
    private keywords;
    constructor(source: string);
    private currentChar;
    private peekChar;
    private advance;
    private skipWhitespace;
    private skipComment;
    private readNumber;
    private readString;
    private readIdentifier;
    tokenize(): Token[];
}
//# sourceMappingURL=lexer.d.ts.map