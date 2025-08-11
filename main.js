const prompt = require('prompt-sync')()
const Stein = require('stein-js-client');
const sheet = new Stein('https://api.steinhq.com/v1/storages/688b7f26c088333365c51fab');

const MENU_PRINCIPAL = `
    Menu Principal\n
    1. Ver todas as oportunidades
    2. Encontrar uma oportunidade
    3. Adicionar uma oportunidade
    4. Atualizar uma oportunidade
    5. Deletar uma oportunidade
    6. Sair
`

const MENU_SAIR = `
    1. Voltar ao Menu Principal
    2. Sair
`

function sair() {
    console.log('Saindo...')
    process.exit()
}

async function main() {
    console.log('Olá, bem vindo ao sistema de planilha das oportunidades de pré-vendas!')
    let etapa = 'menu_principal'

    while(true) {
        if (etapa === 'menu_principal'){
            console.log(MENU_PRINCIPAL)
            let choice = prompt('O que deseja fazer? ')

            switch(choice){
                case '1':
                    etapa = 'view_all_opp'
                    break
                case '2':
                    etapa = 'view_one_opp'
                    break
                case '3':
                    etapa = 'add_opp'
                    break
                case '4':
                    etapa = 'att_opp'
                    break
                case '5':
                    etapa = 'del_opp'
                    break
                case '6':
                    sair()
                    break
                default:
                    console.log('\nEscolha um número válido')
                    
            }
        }
        
        if (etapa === 'view_all_opp') {
            console.log('Todas as oportunidades:\n')
            try {
                const data = await sheet.read("Página1")
                const filteredData = data.filter(obj => obj.Nome !== null)
                console.log(filteredData)
                etapa = 'menu_sair'
            } catch (error) {
                console.error('Erro ao visualizar as oportunidades:', error.message);
            }
        }

        if (etapa === 'view_one_opp') {
            let crmOpp = prompt('Qual o CRM da oportunidade que deseja visualizar? ')

            try {
                const data = await sheet.read("Página1", {search: {CRM: crmOpp}})
                if (data.length > 0) {
                    console.log(data)
                    etapa = 'menu_sair'
                } else {
                    console.log('Este CRM é inválido ou não existe.')
                }
            } catch (error) {
                console.error('Erro ao visualizar esta oportunidade:', error.message);
            }
        }

        if (etapa === 'add_opp') {
            console.log('Adicionar linha na planilha\n')

            let negocio = prompt('Qual o nome do negócio? ')
            let empresa = prompt('Qual o nome da empresa? ')
            let crm = prompt('Qual o número do CRM do HubSpot? ')
            let accountmanager = prompt('Qual o nome do Account Manager responsável? ')
            let prevenda = prompt('Qual o nome do Pré-Venda responsável? ')
            let status = prompt('Qual o status da oportunidade? (Pré-Vendas, Revisão de Proposta, Negócio Fechado) ')

            const data = {
                Nome: negocio,
                Empresa: empresa,
                CRM: crm,
                AccountManager: accountmanager,
                PreVenda: prevenda,
                Status: status
            }

            console.log(data)

            let correto = prompt('Isso está correto? (S/N) ')
            
            if (correto.toLowerCase() === 's') {
                try {
                    await sheet.append("Página1", [data])
                    console.log('Linha adicionada com sucesso!')
                    etapa = 'menu_sair'
                } catch (error) {
                    console.error('Erro ao adicionar oportunidade:', error.message);
                }
            } else {
                let voltar = prompt('Deseja voltar ao Menu Principal? (S/N) ')
                if (voltar.toLowerCase() === 's') etapa = 'menu_principal'
            }
        }

        if (etapa === 'att_opp') {
            console.log('Atualizar linha na planilha\n')
            
            let crmAtt = prompt('Qual o CRM da oportunidade que deseja atualizar? ')
            try {
                const data = await sheet.read("Página1", {search: {CRM: crmAtt}})
                console.log(data)

                if (data.length > 0) {
                    console.log('Caso não queira atualizar um campo, apenas digite N')
    
                    let negocio = prompt('Deseja atualizar o nome do negócio? ')
                    if (negocio.toLowerCase() === 'n') negocio = data[0].Nome
                    let empresa = prompt('Deseja atualizar o nome da empresa? ')
                    if (empresa.toLowerCase() === 'n') empresa = data[0].Empresa
                    let crm = prompt('Deseja atualizar o número do CRM do HubSpot? ')
                    if (crm.toLowerCase() === 'n') crm = data[0].CRM
                    let accountmanager = prompt('Deseja atualizar o nome do Account Manager responsável? ')
                    if (accountmanager.toLowerCase() === 'n') accountmanager = data[0].AccountManager
                    let prevenda = prompt('Deseja atualizar o nome do Pré-Venda responsável? ')
                    if (prevenda.toLowerCase() === 'n') prevenda = data[0].PreVenda
                    let status = prompt('Deseja atualizar o status da oportunidade? (Pré-Vendas, Revisão de Proposta, Negócio Fechado) ')
                    if (status.toLowerCase() === 'n') status = data[0].Status
    
                    const dataAtualizada = {
                        Nome: negocio,
                        Empresa: empresa,
                        CRM: crm,
                        AccountManager: accountmanager,
                        PreVenda: prevenda,
                        Status: status
                    }
    
                    console.log(dataAtualizada)
                    let correto = prompt('Isso está correto? (S/N) ')
    
                    if (correto.toLowerCase() === 's') {
                        try {
                            await sheet.edit("Página1", {
                                search: {CRM: data[0].CRM}, 
                                set: {
                                    Nome: negocio,
                                    Empresa: empresa,
                                    CRM: crm,
                                    AccountManager: accountmanager,
                                    PreVenda: prevenda,
                                    Status: status
                                }
                            })
                            console.log('Linha atualizada com sucesso!')
                            etapa = 'menu_sair'
                        } catch (error) {
                            console.error('Erro ao atualizar oportunidade:', error.message);
                        }
                    } else {
                        let voltar = prompt('Deseja voltar ao Menu Principal? (S/N) ')
                        if (voltar.toLowerCase() === 's') etapa = 'menu_principal'
                    }
                } else {
                    console.log('Não existe nenhuma oportunidade com esse CRM')
                    let voltar = prompt('Deseja voltar ao Menu Principal? (S/N) ')
                    if (voltar.toLowerCase() === 's') etapa = 'menu_principal'
                }
            } catch (error) {
                console.error('Erro ao encontrar oportunidade:', error.message);
            }
        }

        if (etapa === 'del_opp') {
            console.log('Deletar linha na planilha\n')

            let crmDel = prompt('Qual o CRM da oportunidade que deseja deletar? ')
            try {
                const data = await sheet.read("Página1", {search: {CRM: crmDel}})
                console.log(data)

                if (data.length > 0) {
                    let pergunta = prompt('Deseja deletar esta oportunidade? (S/N) ')
                    if (pergunta.toLowerCase() === 's') {
                        try {
                            await sheet.delete("Página1", {search: {CRM: crmDel}})
                            console.log('Linha deletada com sucesso!')
                            etapa = 'menu_sair'
                        } catch (error) {
                            console.error('Erro ao deletar linha da planilha:', error.message);
                        }
                    } else {
                        let voltar = prompt('Deseja voltar ao Menu Principal? (S/N) ')
                        if (voltar.toLowerCase() === 's') etapa = 'menu_principal'
                    }
                } else {
                    console.log('Não existe nenhuma oportunidade com esse CRM')
                    let voltar = prompt('Deseja voltar ao Menu Principal? (S/N) ')
                    if (voltar.toLowerCase() === 's') etapa = 'menu_principal'
                }
            } catch (error) {
                console.error('Erro ao achar oportunidade na planilha:', error.message);
            }
        }

        if (etapa === 'menu_sair') {
            console.log(MENU_SAIR)
            let continuar = prompt('O que deseja fazer? ')
            if (continuar === '1') {
                etapa = 'menu_principal'
            } else {
                sair()
            }
        }
    }
}

main();
