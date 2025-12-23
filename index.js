import express from "express"
import cors from "cors"
import dotenv from "dotenv"

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

app.post("/consulta", async (req, res) => {
  const { cpf } = req.body
  

  if (!cpf || cpf.length !== 11) {
    return res.status(400).json({ error: "CPF inválido" })
  }

  try {
    const response = await fetch(process.env.CSV_URL)
    const csvText = await response.text()
    
    const lines = csvText.split("\n").filter(l => l.trim())
    const delimiter = lines[0].includes("\t") ? "\t" : ","

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(delimiter).map(v => v.trim())
      const rowCPF = values[0]?.replace(/\D/g, "")

      if (rowCPF === cpf) {
        return res.json({
          cpf: values[0],
          campus: values[1],
          ra: values[2],
          nome_aluno: values[3],
          nome_disciplina: values[4],
          horario: values[5],
          local: values[6],
        })
      }
    }

    return res.status(404).json({ error: "CPF não encontrado" })

  } catch (err) {
    console.error(err)
    return res.status(500).json({ error: "Erro interno" })
  }
})

app.listen(process.env.PORT, () => {
  console.log("API rodando na porta", process.env.PORT);
})
