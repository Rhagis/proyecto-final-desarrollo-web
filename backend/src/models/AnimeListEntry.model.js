import mongoose from "mongoose";

const animeListSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    animeCompletado: [{
        animeid: {
            type: Number,
            required: true
        },
        animeTitle: {
            type: String,
            required: true
        },
        animeCoverImage: {
            type: String,
            required: true
        },
        episodes: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        }    
    }],
    animeEnProgreso: [{
        animeid: {
            type: Number,
            required: true
        },
        animeTitle: {
            type: String,
            required: true
        },
        animeCoverImage: {
            type: String,
            required: true
        },    
        episodes: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        }
    }],
    animePlanToWatch: [{
        animeid: {
            type: Number,
            required: true
        },
        animeTitle: {
            type: String,
            required: true
        },
        animeCoverImage: {
            type: String,
            required: true
        },
        episodes: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        }    
    }],
    animeDropped: [{
        animeid: {
            type: Number,
            required: true
        },
        animeTitle: {
            type: String,
            required: true
        },
        animeCoverImage: {
            type: String,
            required: true
        },
        episodes: {
            required: true,
            default: 0,
            min: 0,
            required: true
        }    
    }],

});     
export const AnimeList = mongoose.model('AnimeList', animeListSchema);