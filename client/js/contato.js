import { api } from "./api.js";
import { qs, setLoading } from "./ui.js";

const cName = qs("#cName");
const cPhone = qs("#cPhone");
const cEmail = qs("#cEmail");
const cMsg = qs("#cMsg");
const cSend = qs("#cSend");
const cInfo = qs("#cInfo");

cSend.addEventListener("click", async ()=>{
  cInfo.textContent = "";
  setLoading(cSend, true, "Enviando...");
  try{
    await api.sendContact({
      name: cName.value.trim(),
      phone: cPhone.value.trim(),
      email: cEmail.value.trim(),
      message: cMsg.value.trim()
    });
    cInfo.textContent = "Mensagem enviada! Obrigado.";
    cName.value=""; cPhone.value=""; cEmail.value=""; cMsg.value="";
  }catch(e){
    cInfo.textContent = `Erro: ${e.message}`;
  }finally{
    setLoading(cSend, false);
  }
});
