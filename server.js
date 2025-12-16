const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.static('.'));

// Oyun odaları ve özel odalar
let gameRooms = {};
let privateRooms = {};
let waitingPlayers = [];

// Meyve listesi
const fruits = [
    '🍎', '🍌', '🍊', '🍇', '🍓', '🍑', '🥝', '🍍',
    '🥭', '🍒'
];

// Özel oda oluştur
function createPrivateRoom(roomId, password, creatorName) {
  const room = {
    id: roomId,
    password: password,
    creator: creatorName,
    players: [],
    gameBoard: null,
    currentPlayer: 0,
    openedBoxes: 0,
    gameEnded: false,
    playerScores: [0, 0],
    playerSets: [0, 0],
    playerFruits: [[], []],
    createdAt: Date.now(),
    status: 'waiting' // waiting, playing, finished
  };
  privateRooms[roomId] = room;
  return room;
}

// Özel odayı başlat
function startPrivateGame(roomId) {
  const room = privateRooms[roomId];
  if (!room || room.players.length !== 2) return false;

  // Meyveleri dağıt
  const gameBoard = [];
  for (let fruit of fruits) {
    for (let i = 0; i < 3; i++) {
      gameBoard.push(fruit);
    }
  }
  shuffleArray(gameBoard);

  room.gameBoard = gameBoard;
  room.status = 'playing';
  room.currentPlayer = 0;

  // Oyunculara oyun başlangıç bilgilerini gönder
  room.players.forEach((player, index) => {
    io.to(player.id).emit('privateGameStarted', {
      roomId: roomId,
      playerNumber: index,
      opponentName: room.players[1 - index].playerName,
      gameBoard: room.gameBoard.map(() => null)
    });
  });

  return true;
}

// Yeni oyun odası oluştur
function createGameRoom() {
  const roomId = Math.random().toString(36).substr(2, 9);

  // Meyveleri dağıt (her meyveden 3 adet)
  const gameBoard = [];
  for (let fruit of fruits) {
    for (let i = 0; i < 3; i++) {
      gameBoard.push(fruit);
    }
  }

  // Karıştır
  shuffleArray(gameBoard);

  gameRooms[roomId] = {
    id: roomId,
    players: [],
    gameBoard: gameBoard,
    currentPlayer: 0,
    openedBoxes: 0,
    gameEnded: false,
    playerScores: [0, 0],
    playerSets: [0, 0],
    playerFruits: [[], []],
    createdAt: Date.now()
  };

  return roomId;
}

// Dizi karıştırma fonksiyonu
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

// Skorları güncelle
function updateScores(room) {
  for (let player = 0; player < 2; player++) {
    const fruitCount = {};
    room.playerFruits[player].forEach(fruit => {
      fruitCount[fruit] = (fruitCount[fruit] || 0) + 1;
    });

    // Set sayısını hesapla (3'er adet)
    let sets = 0;
    Object.values(fruitCount).forEach(count => {
      sets += Math.floor(count / 3);
    });

    room.playerSets[player] = sets;
    room.playerScores[player] = room.playerFruits[player].length;
  }
}

// Kazananı belirle
function determineWinner(room) {
  if (room.playerSets[0] > room.playerSets[1]) {
    return { winner: 0, message: '🎉 Oyuncu 1 Kazandı! 🎉' };
  } else if (room.playerSets[1] > room.playerSets[0]) {
    return { winner: 1, message: '🎉 Oyuncu 2 Kazandı! 🎉' };
  } else {
    // Beraberlik durumunda toplam meyve sayısına bak
    if (room.playerScores[0] > room.playerScores[1]) {
      return { winner: 0, message: '🎉 Oyuncu 1 Kazandı! 🎉' };
    } else if (room.playerScores[1] > room.playerScores[0]) {
      return { winner: 1, message: '🎉 Oyuncu 2 Kazandı! 🎉' };
    } else {
      return { winner: -1, message: '🤝 Berabere! 🤝' };
    }
  }
}

// Socket bağlantısı
io.on('connection', (socket) => {
  console.log('Yeni oyuncu bağlandı:', socket.id);

  // Otomatik eşleştirme (eski sistem)
  socket.on('joinWaitingList', (playerName) => {
    socket.playerName = playerName;
    waitingPlayers.push(socket);

    // Eğer 2 oyuncu varsa, oyun odası oluştur
    if (waitingPlayers.length >= 2) {
      const player1 = waitingPlayers.shift();
      const player2 = waitingPlayers.shift();

      const roomId = createGameRoom();
      const room = gameRooms[roomId];

      // Oyuncuları odaya ekle
      room.players = [player1, player2];

      // Oyuncuları odaya kat
      player1.join(roomId);
      player2.join(roomId);

      // Oyunculara oda bilgilerini gönder
      io.to(player1.id).emit('gameStarted', {
        roomId: roomId,
        playerNumber: 0,
        opponentName: player2.playerName,
        gameBoard: room.gameBoard.map(() => null) // Başlangıçta tüm kutular kapalı
      });

      io.to(player2.id).emit('gameStarted', {
        roomId: roomId,
        playerNumber: 1,
        opponentName: player1.playerName,
        gameBoard: room.gameBoard.map(() => null)
      });

      // İlk oyuncuya sıra verildiğini bildir
      io.to(roomId).emit('turnUpdate', {
        currentPlayer: 0,
        playerName: player1.playerName
      });
    }
  });

  // Özel oda oluştur
  socket.on('createPrivateRoom', (data) => {
    const { roomId, password, playerName } = data;

    // Oda ID'si kontrolü
    if (privateRooms[roomId]) {
      socket.emit('roomError', { message: 'Bu oda ID\'si zaten kullanılıyor!' });
      return;
    }

    // Oda oluştur
    const room = createPrivateRoom(roomId, password, playerName);
    socket.playerName = playerName;
    socket.roomId = roomId;
    socket.join(roomId);

    room.players.push(socket);

    socket.emit('roomCreated', {
      roomId: roomId,
      message: 'Oda başarıyla oluşturuldu! Arkadaşınızı bekleyin.'
    });

    console.log(`Özel oda oluşturuldu: ${roomId}`);
  });

  // Özel odaya katıl
  socket.on('joinPrivateRoom', (data) => {
    const { roomId, password, playerName } = data;

    const room = privateRooms[roomId];
    if (!room) {
      socket.emit('roomError', { message: 'Oda bulunamadı!' });
      return;
    }

    if (room.password !== password) {
      socket.emit('roomError', { message: 'Şifre yanlış!' });
      return;
    }

    if (room.players.length >= 2) {
      socket.emit('roomError', { message: 'Oda dolu!' });
      return;
    }

    if (room.status !== 'waiting') {
      socket.emit('roomError', { message: 'Oyun zaten başladı!' });
      return;
    }

    // Oyuncuyu odaya ekle
    socket.playerName = playerName;
    socket.roomId = roomId;
    socket.join(roomId);

    room.players.push(socket);

    // İlk oyuncuya katılma bilgisini gönder
    io.to(room.players[0].id).emit('playerJoined', {
      opponentName: playerName,
      message: `${playerName} odaya katıldı! Oyunu başlatabilirsiniz.`
    });

    // Katılan oyuncuya başarı mesajı gönder
    socket.emit('roomJoined', {
      roomId: roomId,
      message: 'Odaya başarıyla katıldınız! Oyun başlayacak.'
    });

    console.log(`${playerName} ${roomId} odasına katıldı`);
  });

  // Özel oyunu başlat
  socket.on('startPrivateGame', (roomId) => {
    const room = privateRooms[roomId];
    if (!room || room.players[0].id !== socket.id) {
      socket.emit('roomError', { message: 'Bu işlemi yapma yetkiniz yok!' });
      return;
    }

    if (room.players.length !== 2) {
      socket.emit('roomError', { message: 'Oyunu başlatmak için 2 oyuncu gerekli!' });
      return;
    }

    startPrivateGame(roomId);
  });

  // Kutu açma işlemi (hem otomatik hem özel odalar için)
  socket.on('openBox', (data) => {
    const { roomId, boxIndex } = data;

    // Önce özel odalarda ara
    let room = privateRooms[roomId];
    let isPrivateRoom = true;

    // Özel oda bulunamazsa otomatik odalarda ara
    if (!room) {
      room = gameRooms[roomId];
      isPrivateRoom = false;
    }

    if (!room || room.gameEnded) return;

    // Sıra kontrolü
    const playerIndex = room.players.findIndex(p => p.id === socket.id);
    if (playerIndex !== room.currentPlayer) return;

    // Kutuyu aç
    const fruit = room.gameBoard[boxIndex];
    room.playerFruits[playerIndex].push(fruit);
    room.openedBoxes++;

    // Skorları güncelle
    updateScores(room);

    // Tüm kutular açıldı mı kontrol et
    if (room.openedBoxes === 30) {
      room.gameEnded = true;
      const result = determineWinner(room);

      // Oyun sonu mesajını gönder
      io.to(roomId).emit('gameOver', {
        winner: result.winner,
        message: result.message,
        finalScores: room.playerScores,
        finalSets: room.playerSets
      });

      // Özel oda ise durumu güncelle
      if (isPrivateRoom) {
        room.status = 'finished';
      }
    } else {
      // Sırayı değiştir
      room.currentPlayer = room.currentPlayer === 0 ? 1 : 0;

      // Güncellenmiş durumu tüm oyunculara gönder
      io.to(roomId).emit('boxOpened', {
        boxIndex: boxIndex,
        fruit: fruit,
        playerIndex: playerIndex,
        playerFruits: room.playerFruits,
        scores: room.playerScores,
        sets: room.playerSets,
        currentPlayer: room.currentPlayer,
        currentPlayerName: room.players[room.currentPlayer].playerName
      });
    }
  });

  // Oyunu yeniden başlat (hem otomatik hem özel odalar için)
  socket.on('restartGame', (roomId) => {
    // Önce özel odalarda ara
    let room = privateRooms[roomId];
    let isPrivateRoom = true;

    // Özel oda bulunamazsa otomatik odalarda ara
    if (!room) {
      room = gameRooms[roomId];
      isPrivateRoom = false;
    }

    if (!room) return;

    // Yeni oyun tahtası oluştur
    const gameBoard = [];
    for (let fruit of fruits) {
      for (let i = 0; i < 3; i++) {
        gameBoard.push(fruit);
      }
    }
    shuffleArray(gameBoard);

    // Odayı sıfırla
    room.gameBoard = gameBoard;
    room.currentPlayer = 0;
    room.openedBoxes = 0;
    room.gameEnded = false;
    room.playerScores = [0, 0];
    room.playerSets = [0, 0];
    room.playerFruits = [[], []];

    if (isPrivateRoom) {
      room.status = 'playing';
    }

    // Yeni oyunu başlat
    room.players.forEach(player => {
      io.to(player.id).emit('gameRestarted', {
        gameBoard: room.gameBoard.map(() => null)
      });
    });

    // İlk oyuncuya sıra verildiğini bildir
    io.to(roomId).emit('turnUpdate', {
      currentPlayer: 0,
      playerName: room.players[0].playerName
    });
  });

  // Bağlantı kesildiğinde
  socket.on('disconnect', () => {
    console.log('Oyuncu bağlantısı kesildi:', socket.id);

    // Bekleme listesinden çıkar
    const waitingIndex = waitingPlayers.findIndex(p => p.id === socket.id);
    if (waitingIndex !== -1) {
      waitingPlayers.splice(waitingIndex, 1);
    }

    // Özel odalardaki bağlantıyı kontrol et
    for (const roomId in privateRooms) {
      const room = privateRooms[roomId];
      const playerIndex = room.players.findIndex(p => p.id === socket.id);

      if (playerIndex !== -1) {
        room.status = 'waiting';
        room.players.splice(playerIndex, 1);

        // Kalan oyuncuya bilgi ver
        if (room.players.length > 0) {
          io.to(room.players[0].id).emit('playerDisconnected', {
            message: 'Rakip bağlantıyı kesti. Yeni oyuncu bekleniyor.'
          });
        }

        // Oda boşsa temizle
        if (room.players.length === 0) {
          delete privateRooms[roomId];
        }
        break;
      }
    }

    // Otomatik oyunlardaki odaları kontrol et
    for (const roomId in gameRooms) {
      const room = gameRooms[roomId];
      const playerIndex = room.players.findIndex(p => p.id === socket.id);

      if (playerIndex !== -1) {
        // Oyunu sonlandır
        room.gameEnded = true;
        io.to(roomId).emit('playerDisconnected', {
          disconnectedPlayer: playerIndex,
          message: 'Rakip bağlantıyı kesti. Oyun sona erdi.'
        });

        // Odayı temizle
        delete gameRooms[roomId];
        break;
      }
    }
  });
});

// Eski odaları temizle (30 dakikadan eski)
setInterval(() => {
  const now = Date.now();
  for (const roomId in gameRooms) {
    if (now - gameRooms[roomId].createdAt > 30 * 60 * 1000) {
      delete gameRooms[roomId];
    }
  }
}, 60 * 1000);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server ${PORT} portunda çalışıyor`);
});
