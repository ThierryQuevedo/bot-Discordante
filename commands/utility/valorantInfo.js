const { SlashCommandBuilder, EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, ComponentType } = require('discord.js');
const axios = require('axios');

// Funções Auxiliares de API
async function getMapInfo(nome) {
    const res = await axios.get(`https://valorant-api.com/v1/maps?language=pt-BR`);
    return res.data.data.find(m => m.displayName.toLowerCase() === nome.toLowerCase());
}

async function getAgentInfo(nome) {
    const res = await axios.get(`https://valorant-api.com/v1/agents?language=pt-BR&isPlayableCharacter=true`);
    return res.data.data.find(a => a.displayName.toLowerCase() === nome.toLowerCase());
}

async function getWeaponInfo(nome) {
    const res = await axios.get(`https://valorant-api.com/v1/weapons?language=pt-BR`);
    return res.data.data.find(w => w.displayName.toLowerCase() === nome.toLowerCase());
}

async function getSkinInfo(nome) {
    const res = await axios.get(`https://valorant-api.com/v1/weapons/skins?language=pt-BR`);
    return res.data.data.find(s => 
        s.displayName.toLowerCase().includes(nome.toLowerCase()) && 
        !s.displayName.toLowerCase().includes("padrão")
    );
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('v-info')
        .setDescription('Traz informações sobre o jogo Valorant')
        .addStringOption(option => option
            .setName('categoria')
            .setDescription('O que deseja buscar?')
            .setRequired(true)
            .addChoices(
                { name: 'Agente', value: 'agente' },
                { name: 'Mapa', value: 'mapa' },
                { name: 'Skin', value: 'skin' },
                { name: 'Arma', value: 'arma' },
            ))
        .addStringOption(option => option
            .setName('busca')
            .setDescription('Digite o nome do item')
            .setRequired(true)),

    async execute(interaction) {
        // ESSENCIAL: Evita o erro de "Unknown Interaction" (3 segundos)
        await interaction.deferReply();

        const categoria = interaction.options.getString('categoria');
        const busca = interaction.options.getString('busca').toLowerCase();

        try {
            // --- LÓGICA DE MAPA ---
            if (categoria === 'mapa') {
                const dados = await getMapInfo(busca);
                if (!dados) return interaction.editReply(`Mapa **${busca}** não encontrado.`);

                const embed = new EmbedBuilder()
                    .setTitle(dados.displayName)
                    .addFields(
                        { name: "Coordenadas", value: dados.coordinates || 'Não disponível', inline: true }
                    )
                    .setColor(0xff4655)
                    .setImage(dados.splash)
                    .setThumbnail(dados.displayIcon);

                return interaction.editReply({ embeds: [embed] });
            }

            // --- LÓGICA DE AGENTE (Com Botões de Habilidades) ---
            if (categoria === 'agente') {
                const dados = await getAgentInfo(busca);
                if (!dados) return interaction.editReply(`Agente **${busca}** não encontrado.`);

                const corHex = (dados.backgroundGradientColors?.[0] || "FD4556ff").slice(0, 6);
                
                const criarEmbedAgente = () => new EmbedBuilder()
                    .setColor(parseInt(corHex, 16))
                    .setTitle(dados.displayName)
                    .setDescription(dados.description)
                    .setThumbnail(dados.displayIcon)
                    .setImage(dados.bustPortrait)
                    .addFields({ name: 'Função', value: dados.role?.displayName || 'N/A' });

                const row = new ActionRowBuilder().addComponents(
                    dados.abilities.filter(h => h.displayIcon).slice(0, 5).map((hab, index) => 
                        new ButtonBuilder()
                            .setCustomId(`hab_${index}`)
                            .setLabel(hab.displayName)
                            .setStyle(ButtonStyle.Secondary)
                    )
                );

                const msg = await interaction.editReply({ embeds: [criarEmbedAgente()], components: [row] });
                const collector = msg.createMessageComponentCollector({ componentType: ComponentType.Button, time: 60000 });

                collector.on('collect', async i => {
                    if (i.user.id !== interaction.user.id) return i.reply({ content: "Não é para você!", ephemeral: true });
                    const idx = parseInt(i.customId.split('_')[1]);
                    const hab = dados.abilities[idx];

                    const embedHab = new EmbedBuilder()
                        .setColor(parseInt(corHex, 16))
                        .setTitle(`Habilidade: ${hab.displayName}`)
                        .setDescription(hab.description)
                        .setThumbnail(hab.displayIcon);

                    await i.update({ embeds: [embedHab] });
                });
                return;
            }

            // --- LÓGICA DE ARMA ---
            if (categoria === 'arma') {
                const dados = await getWeaponInfo(busca);
                if (!dados) return interaction.editReply(`Arma **${busca}** não encontrada.`);

                const skin = dados.skins[Math.floor(Math.random() * dados.skins.length)];
                const img = skin.chromas[0]?.fullRender || dados.displayIcon;

                const embed = new EmbedBuilder()
                    .setTitle(`${dados.displayName} (Skin Aleatória)`)
                    .setDescription(`Skin exibida: **${skin.displayName}**`)
                    .setImage(img)
                    .setColor(0xff4655)
                    .addFields({ name: 'Preço', value: `${dados.shopData?.cost || 'Grátis'} Creds` });

                return interaction.editReply({ embeds: [embed] });
            }

            // --- LÓGICA DE SKIN ---
            if (categoria === 'skin') {
                const dados = await getSkinInfo(busca);
                if (!dados) return interaction.editReply(`Skin **${busca}** não encontrada.`);

                const img = dados.chromas[0]?.fullRender || dados.displayIcon;
                const embed = new EmbedBuilder()
                    .setTitle(dados.displayName)
                    .setImage(img)
                    .setColor(0xff4655);

                return interaction.editReply({ embeds: [embed] });
            }

        } catch (error) {
            console.error(error);
            await interaction.editReply("Erro ao processar os dados da Riot.");
        }
    }
};