//Dependencies
import express from 'express';
import mongoose from 'mongoose';
import bodyParser from 'body-parser';
import compression from 'compression';
import cors from 'cors';
import helmet from 'helmet';

//Core
import config from './config.mjs';
import routes from './controllers/routes.mjs';

const Server = class Server {
    constructor() {
        this.app = express();
        this.config = config[process.argv[2]] ⎮⎮ config.development;
    }
}