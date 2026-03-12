import {
    _decorator, Component, Node, MeshRenderer, Vec3, Color, Quat,
    primitives, utils, Material, gfx, ParticleSystem, CurveRange,
    GradientRange, Gradient, ColorKey, AlphaKey, director
} from 'cc';

const { ccclass, executionOrder } = _decorator;

@ccclass('SceneBuilder')
@executionOrder(-1)
export class SceneBuilder extends Component {

    start() {
        this.buildGround();
        this.buildTrees();
        this.buildMountains();
        this.buildCampfire();
        this.buildMetallicSphere();
        this.buildCharacter();
    }

    // ─── Ground (grass plane) ──────────────────────────────────
    private buildGround() {
        const ground = new Node('Ground');
        ground.parent = this.node;
        ground.setPosition(0, 0, 0);
        ground.setScale(new Vec3(1, 1, 1));

        const mr = ground.addComponent(MeshRenderer);
        mr.mesh = utils.MeshUtils.createMesh(primitives.box({
            width: 100,
            height: 0.2,
            length: 100,
            widthSegments: 1,
            heightSegments: 1,
            lengthSegments: 1,
        }));
        mr.material = this.createToonMaterial(
            new Color(85, 170, 60, 255),   // main green
            new Color(55, 120, 35, 255)    // shadow green
        );
    }

    // ─── Trees ──────────────────────────────────────────────────
    private buildTrees() {
        this.createTree(new Vec3(-6, 0, -4));
        this.createTree(new Vec3(8, 0, -7));
    }

    private createTree(pos: Vec3) {
        const tree = new Node('Tree');
        tree.parent = this.node;
        tree.setPosition(pos);

        // Trunk (cylinder)
        const trunk = new Node('Trunk');
        trunk.parent = tree;
        trunk.setPosition(0, 1.5, 0);

        const trunkMR = trunk.addComponent(MeshRenderer);
        trunkMR.mesh = utils.MeshUtils.createMesh(primitives.cylinder({
            radiusTop: 0.25,
            radiusBottom: 0.35,
            height: 3,
            radialSegments: 8,
            heightSegments: 1,
        }));
        trunkMR.material = this.createToonMaterial(
            new Color(139, 90, 43, 255),
            new Color(90, 55, 25, 255)
        );

        // Canopy layers (3 cones for anime-style tree)
        const canopyColors: [Color, Color][] = [
            [new Color(34, 139, 34, 255), new Color(20, 90, 20, 255)],
            [new Color(50, 160, 50, 255), new Color(30, 105, 30, 255)],
            [new Color(60, 180, 60, 255), new Color(35, 115, 35, 255)],
        ];

        for (let i = 0; i < 3; i++) {
            const canopy = new Node(`Canopy_${i}`);
            canopy.parent = tree;
            canopy.setPosition(0, 3.0 + i * 1.2, 0);

            const canopyMR = canopy.addComponent(MeshRenderer);
            canopyMR.mesh = utils.MeshUtils.createMesh(primitives.cone({
                radius: 2.0 - i * 0.5,
                height: 2.2,
                radialSegments: 8,
                heightSegments: 1,
            }));
            canopyMR.material = this.createToonMaterial(canopyColors[i][0], canopyColors[i][1]);
        }
    }

    // ─── Mountains (background) ─────────────────────────────────
    private buildMountains() {
        const mountainData = [
            { pos: new Vec3(-30, 7, -60), scale: new Vec3(25, 15, 10), color: new Color(100, 120, 140, 255), shadow: new Color(70, 85, 100, 255) },
            { pos: new Vec3(0, 10, -70), scale: new Vec3(30, 20, 12), color: new Color(90, 110, 135, 255), shadow: new Color(60, 75, 95, 255) },
            { pos: new Vec3(35, 6, -55), scale: new Vec3(22, 12, 10), color: new Color(110, 125, 145, 255), shadow: new Color(75, 88, 105, 255) },
            { pos: new Vec3(-15, 5, -50), scale: new Vec3(18, 10, 8), color: new Color(120, 135, 150, 255), shadow: new Color(80, 92, 108, 255) },
            { pos: new Vec3(20, 8, -65), scale: new Vec3(28, 16, 11), color: new Color(95, 115, 138, 255), shadow: new Color(65, 80, 98, 255) },
        ];

        for (let i = 0; i < mountainData.length; i++) {
            const d = mountainData[i];
            const mtn = new Node(`Mountain_${i}`);
            mtn.parent = this.node;
            mtn.setPosition(d.pos);
            mtn.setScale(d.scale);

            const mr = mtn.addComponent(MeshRenderer);
            mr.mesh = utils.MeshUtils.createMesh(primitives.cone({
                radius: 1,
                height: 2,
                radialSegments: 6,
                heightSegments: 1,
            }));
            mr.material = this.createToonMaterial(d.color, d.shadow);
        }
    }

    // ─── Campfire ───────────────────────────────────────────────
    private buildCampfire() {
        const campfire = new Node('Campfire');
        campfire.parent = this.node;
        campfire.setPosition(3, 0, 2);

        // Stone ring
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const stone = new Node(`Stone_${i}`);
            stone.parent = campfire;
            stone.setPosition(Math.cos(angle) * 0.8, 0.15, Math.sin(angle) * 0.8);
            stone.setScale(new Vec3(0.25, 0.2, 0.3));

            const mr = stone.addComponent(MeshRenderer);
            mr.mesh = utils.MeshUtils.createMesh(primitives.box({
                width: 1, height: 1, length: 1,
            }));
            mr.material = this.createToonMaterial(
                new Color(100, 95, 90, 255),
                new Color(65, 60, 55, 255)
            );
        }

        // Logs
        for (let i = 0; i < 3; i++) {
            const log = new Node(`Log_${i}`);
            log.parent = campfire;
            const angle = (i / 3) * Math.PI * 2;
            log.setPosition(0, 0.15, 0);
            log.setRotationFromEuler(0, angle * 180 / Math.PI, 0);
            log.setScale(new Vec3(0.15, 0.12, 0.7));

            const mr = log.addComponent(MeshRenderer);
            mr.mesh = utils.MeshUtils.createMesh(primitives.cylinder({
                radiusTop: 1,
                radiusBottom: 1,
                height: 1,
                radialSegments: 6,
                heightSegments: 1,
            }));
            mr.material = this.createToonMaterial(
                new Color(80, 50, 30, 255),
                new Color(50, 30, 15, 255)
            );
        }

        // Fire particle system
        this.createFireParticles(campfire);

        // Fire point light (emissive glow via a small bright sphere)
        const glowNode = new Node('FireGlow');
        glowNode.parent = campfire;
        glowNode.setPosition(0, 0.8, 0);
        glowNode.setScale(new Vec3(0.3, 0.3, 0.3));
        const glowMR = glowNode.addComponent(MeshRenderer);
        glowMR.mesh = utils.MeshUtils.createMesh(primitives.sphere({
            radius: 1, segments: 8,
        }));
        glowMR.material = this.createEmissiveMaterial(new Color(255, 150, 30, 255));
    }

    private createFireParticles(parent: Node) {
        const fireNode = new Node('FireParticles');
        fireNode.parent = parent;
        fireNode.setPosition(0, 0.3, 0);

        const ps = fireNode.addComponent(ParticleSystem);
        ps.capacity = 80;
        ps.loop = true;
        ps.playOnAwake = true;
        ps.duration = 2;

        // Emission rate
        ps.rateOverTime = this.createCurveRange(30);

        // Lifetime
        ps.startLifetime = this.createCurveRange(0.6, 1.2);

        // Speed
        ps.startSpeed = this.createCurveRange(1.5, 3.0);

        // Size
        ps.startSize3D = false;
        ps.startSizeX = this.createCurveRange(0.2, 0.5);

        // Shape - cone pointing up
        const shapeModule = ps.shapeModule;
        shapeModule.enable = true;
        shapeModule.shapeType = 0; // cone
        shapeModule.angle = 15;
        shapeModule.radius = 0.3;

        // Color over lifetime
        const colorModule = ps.colorOverLifetimeModule;
        colorModule.enable = true;

        // Size over lifetime
        const sizeModule = ps.sizeOvertimeModule;
        sizeModule.enable = true;
        sizeModule.size = this.createCurveRange(1.0, 0.0);

        // Gravity (negative = upward for fire)
        ps.gravityModifier = this.createCurveRange(-0.5);

        // Spark particles
        const sparkNode = new Node('SparkParticles');
        sparkNode.parent = parent;
        sparkNode.setPosition(0, 0.5, 0);

        const sparkPS = sparkNode.addComponent(ParticleSystem);
        sparkPS.capacity = 20;
        sparkPS.loop = true;
        sparkPS.playOnAwake = true;
        sparkPS.duration = 3;
        sparkPS.rateOverTime = this.createCurveRange(5);
        sparkPS.startLifetime = this.createCurveRange(1.0, 2.0);
        sparkPS.startSpeed = this.createCurveRange(2.0, 4.0);
        sparkPS.startSize3D = false;
        sparkPS.startSizeX = this.createCurveRange(0.05, 0.1);
        sparkPS.gravityModifier = this.createCurveRange(-0.3);

        const sparkShape = sparkPS.shapeModule;
        sparkShape.enable = true;
        sparkShape.shapeType = 0;
        sparkShape.angle = 25;
        sparkShape.radius = 0.2;
    }

    // ─── Metallic Sphere with Reflection ─────────────────────────
    private buildMetallicSphere() {
        const sphere = new Node('MetallicSphere');
        sphere.parent = this.node;
        sphere.setPosition(-3, 1, 3);

        const mr = sphere.addComponent(MeshRenderer);
        mr.mesh = utils.MeshUtils.createMesh(primitives.sphere({
            radius: 1,
            segments: 32,
        }));
        mr.material = this.createMetallicMaterial();
    }

    // ─── Character ──────────────────────────────────────────────
    private buildCharacter() {
        const character = new Node('Character');
        character.parent = this.node;
        character.setPosition(0, 0, 5);

        // Body (capsule-like: cylinder + 2 spheres)
        const body = new Node('Body');
        body.parent = character;
        body.setPosition(0, 1.0, 0);

        const bodyMR = body.addComponent(MeshRenderer);
        bodyMR.mesh = utils.MeshUtils.createMesh(primitives.cylinder({
            radiusTop: 0.35,
            radiusBottom: 0.4,
            height: 1.2,
            radialSegments: 12,
            heightSegments: 1,
        }));
        bodyMR.material = this.createToonMaterial(
            new Color(65, 105, 225, 255),   // anime blue
            new Color(40, 65, 145, 255)
        );

        // Head
        const head = new Node('Head');
        head.parent = character;
        head.setPosition(0, 2.0, 0);

        const headMR = head.addComponent(MeshRenderer);
        headMR.mesh = utils.MeshUtils.createMesh(primitives.sphere({
            radius: 0.35,
            segments: 16,
        }));
        headMR.material = this.createToonMaterial(
            new Color(255, 220, 185, 255),  // skin tone
            new Color(210, 170, 140, 255)
        );

        // Hair (anime-style spiky)
        const hair = new Node('Hair');
        hair.parent = character;
        hair.setPosition(0, 2.3, 0);
        hair.setScale(new Vec3(0.5, 0.4, 0.45));

        const hairMR = hair.addComponent(MeshRenderer);
        hairMR.mesh = utils.MeshUtils.createMesh(primitives.sphere({
            radius: 1,
            segments: 12,
        }));
        hairMR.material = this.createToonMaterial(
            new Color(50, 50, 65, 255),     // dark anime hair
            new Color(25, 25, 35, 255)
        );

        // Legs
        for (let i = -1; i <= 1; i += 2) {
            const leg = new Node(`Leg_${i > 0 ? 'R' : 'L'}`);
            leg.parent = character;
            leg.setPosition(i * 0.18, 0.35, 0);

            const legMR = leg.addComponent(MeshRenderer);
            legMR.mesh = utils.MeshUtils.createMesh(primitives.cylinder({
                radiusTop: 0.12,
                radiusBottom: 0.14,
                height: 0.7,
                radialSegments: 8,
                heightSegments: 1,
            }));
            legMR.material = this.createToonMaterial(
                new Color(50, 50, 55, 255),
                new Color(30, 30, 35, 255)
            );
        }

        // Arms
        for (let i = -1; i <= 1; i += 2) {
            const arm = new Node(`Arm_${i > 0 ? 'R' : 'L'}`);
            arm.parent = character;
            arm.setPosition(i * 0.55, 1.3, 0);

            const armMR = arm.addComponent(MeshRenderer);
            armMR.mesh = utils.MeshUtils.createMesh(primitives.cylinder({
                radiusTop: 0.08,
                radiusBottom: 0.1,
                height: 0.8,
                radialSegments: 8,
                heightSegments: 1,
            }));
            armMR.material = this.createToonMaterial(
                new Color(255, 220, 185, 255),
                new Color(210, 170, 140, 255)
            );
        }

        // Eyes (two small spheres)
        for (let i = -1; i <= 1; i += 2) {
            const eye = new Node(`Eye_${i > 0 ? 'R' : 'L'}`);
            eye.parent = character;
            eye.setPosition(i * 0.12, 2.05, 0.3);
            eye.setScale(new Vec3(0.08, 0.1, 0.05));

            const eyeMR = eye.addComponent(MeshRenderer);
            eyeMR.mesh = utils.MeshUtils.createMesh(primitives.sphere({
                radius: 1,
                segments: 8,
            }));
            eyeMR.material = this.createToonMaterial(
                new Color(30, 60, 180, 255),  // anime blue eyes
                new Color(15, 30, 100, 255)
            );
        }

        // Add CharacterController
        const { CharacterController } = require('./CharacterController');
        character.addComponent(CharacterController);

        // Set camera follow target
        const cameraNode = director.getScene()?.getChildByName('Main Camera');
        if (cameraNode) {
            const follow = cameraNode.getComponent('CameraFollow') as any;
            if (follow) {
                follow.target = character;
            }
        }
    }

    // ─── Material Helpers ──────────────────────────────────────
    private createToonMaterial(mainColor: Color, shadowColor: Color): Material {
        const mat = new Material();
        mat.initialize({
            effectName: 'builtin-unlit',
            defines: {},
            states: {},
        });
        mat.setProperty('mainColor', mainColor);
        return mat;
    }

    private createMetallicMaterial(): Material {
        const mat = new Material();
        mat.initialize({
            effectName: 'builtin-standard',
            defines: {},
            states: {},
        });
        mat.setProperty('albedo', new Color(200, 200, 210, 255));
        mat.setProperty('metallic', 0.95);
        mat.setProperty('roughness', 0.05);
        return mat;
    }

    private createEmissiveMaterial(color: Color): Material {
        const mat = new Material();
        mat.initialize({
            effectName: 'builtin-unlit',
            defines: {},
            states: {},
        });
        mat.setProperty('mainColor', color);
        return mat;
    }

    private createCurveRange(constantOrMin: number, max?: number): CurveRange {
        const cr = new CurveRange();
        if (max !== undefined) {
            cr.mode = 3; // TwoConstants
            cr.constantMin = constantOrMin;
            cr.constantMax = max;
        } else {
            cr.mode = 0; // Constant
            cr.constant = constantOrMin;
        }
        return cr;
    }
}
